import * as React from "react";

import { getLogger } from "@logtape/logtape";
import { Role } from "~/features/auth/constants/roles";
import { findOptionalUserByEmail } from "~/features/auth/server/api/find-optional-user-by-email";
import { requireRole } from "~/features/auth/server/api/require-role";
import { type ClientFormData } from "~/features/crm/schemas/client-schema";
import {
  createClientByContractorId,
  deleteClient as deleteClientDb,
  updateClient as updateClientDb
} from "~/features/crm/server/db/mutations";
import {
  getClientById,
  getClientsByClerkUserId,
  getClientListByContractorId,
  type ClientListOptions,
  type ClientListResult
} from "~/features/crm/server/db/queries";
import { type Client } from "~/features/crm/types/client";
import { type ServiceResult } from "~/lib/services/errors";
import { SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

const log = getLogger(["app", "crm", "service"]);

// ---------------------------------------------------------------------------
// Read service (cached for request deduplication during render)
// ---------------------------------------------------------------------------

export const getClientList = React.cache(async function ({
  contractorId,
  options
}: {
  contractorId: string;
  options: ClientListOptions;
}): Promise<ServiceResult<ClientListResult>> {
  // The search text may hold a name or an email
  const { search, ...filters } = options;
  log.info("Loading client list", { contractorId, ...filters, hasSearch: Boolean(search) });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, operation: "createClient", errorCode: roleErr.code });
    return [roleErr, null];
  }

  return getClientListByContractorId({ contractorId, options });
});

export const getContractorClient = React.cache(async function ({
  contractorId,
  clientId
}: {
  contractorId: string;
  clientId: string;
}): Promise<ServiceResult<Client>> {
  log.info("Loading client detail", { contractorId, clientId });

  const [clientError, client] = await getClientById({ id: clientId });
  if (clientError) {
    log.error("Failed to fetch client", { contractorId, clientId, errorCode: clientError.code });
    return [clientError, null];
  }

  if (client.contractorId !== contractorId) {
    log.warn("Ownership check failed: client belongs to another contractor", {
      contractorId,
      clientId,
      operation: "getClientDetail"
    });
    return [SupabaseServiceError.unauthorized(), null];
  }

  return [null, client];
});

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

async function checkOwnership(clientId: string, contractorId: string): Promise<SupabaseServiceResult<Client>> {
  const [err, client] = await getClientById({ id: clientId });
  if (err) {
    log.error("Failed to fetch client", { clientId, operation: "checkOwnership", errorCode: err.code });
    return [err, null];
  }

  if (client.contractorId !== contractorId) {
    log.warn("Ownership check failed: client belongs to another contractor", {
      clientId,
      contractorId,
      operation: "checkOwnership"
    });
    return [SupabaseServiceError.unauthorized(), null];
  }

  return [null, client];
}

// ---------------------------------------------------------------------------
// Mutation service
// ---------------------------------------------------------------------------

export async function createClient({
  contractorId,
  data
}: {
  contractorId: string;
  data: ClientFormData;
}): Promise<ServiceResult<Client>> {
  log.info("Creating client", { contractorId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, operation: "createClient", errorCode: roleErr.code });
    return [roleErr, null];
  }

  let clerkUserId: string | null = null;
  if (data.email) {
    const [clerkErr, optionalUser] = await findOptionalUserByEmail(data.email);
    if (clerkErr) {
      log.warn("Clerk lookup failed — creating client without clerkUserId", {
        contractorId,
        operation: "createClient"
      });
    } else if (optionalUser) {
      clerkUserId = optionalUser.id;
      log.info("Found existing Clerk user for new client", { contractorId, operation: "createClient" });
    }
  }

  const [createErr, client] = await createClientByContractorId({ contractorId, data: { ...data, clerkUserId } });
  if (createErr) {
    log.error("DB insert failed", { contractorId, operation: "createClient", errorCode: createErr.code });
    return [createErr, null];
  }

  log.info("Client created successfully", { contractorId, clientId: client.id });
  return [null, client];
}

export async function updateClient({
  contractorId,
  clientId,
  data
}: {
  contractorId: string;
  clientId: string;
  data: ClientFormData;
}): Promise<ServiceResult<Client>> {
  log.info("Updating client", { contractorId, clientId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, operation: "updateClient", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [ownerErr, existing] = await checkOwnership(clientId, contractorId);
  if (ownerErr) return [ownerErr, null];

  if (existing.clerkUserId && data.email !== existing.email) {
    const validationError = SupabaseServiceError.validation("Cannot change email of registered client");
    log.warn("Attempted to change email of registered client", { contractorId, clientId, operation: "updateClient" });
    return [validationError, null];
  }

  const [updateErr, updated] = await updateClientDb({ id: clientId, data });
  if (updateErr) {
    log.error("DB update failed", { contractorId, clientId, operation: "updateClient", errorCode: updateErr.code });
    return [updateErr, null];
  }

  log.info("Client updated successfully", { contractorId, clientId });
  return [null, updated];
}

export const getClientsForClerkUser = React.cache(async function (
  clerkUserId: string
): Promise<SupabaseServiceResult<Array<Client>>> {
  const [err, clientRecords] = await getClientsByClerkUserId({ clerkUserId });
  if (err) {
    log.error("Failed to fetch client records by clerkUserId", { clerkUserId, errorCode: err.code });
    return [err, null];
  }

  log.info("Fetched client records by clerkUserId", { clerkUserId, count: clientRecords.length });
  return [null, clientRecords];
});

export async function deleteClient({
  contractorId,
  clientId
}: {
  contractorId: string;
  clientId: string;
}): Promise<ServiceResult<{ id: string }>> {
  log.info("Deleting client", { contractorId, clientId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, operation: "deleteClient", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [ownerErr] = await checkOwnership(clientId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const [deleteErr] = await deleteClientDb({ id: clientId });
  if (deleteErr) {
    log.error("DB delete failed", { contractorId, clientId, operation: "deleteClient", errorCode: deleteErr.code });
    return [deleteErr, null];
  }

  log.info("Client deleted successfully", { contractorId, clientId });
  return [null, { id: clientId }];
}
