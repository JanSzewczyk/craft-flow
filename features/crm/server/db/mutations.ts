import { and, eq, isNull } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { type Client } from "~/features/crm/types/client";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { clients } from "./schema";

const log = getLogger(["app", "crm", "db"]);
const RESOURCE_NAME = "Client";

type ClientInput = Pick<Client, "name" | "email" | "phone" | "clerkUserId">;

export async function createClientByContractorId({
  contractorId,
  data,
  dbClient = db
}: {
  contractorId: string;
  data: ClientInput;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Client>> {
  try {
    const rows = await dbClient
      .insert(clients)
      .values({ contractorId, ...data })
      .returning();

    const row = rows[0];
    if (!row) {
      const error = SupabaseServiceError.unknown(`Failed to create ${RESOURCE_NAME} — no row returned`);
      log.error("Insert returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Created client", { contractorId, clientId: row.id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to create client", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateClient({
  id,
  data,
  dbClient = db
}: {
  id: string;
  data: Partial<ClientInput>;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Client>> {
  try {
    const [row] = await dbClient
      .update(clients)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Update returned no rows", { id, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated client", { id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to update client", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function linkClientsByEmail({
  email,
  clerkUserId,
  dbClient = db
}: {
  email: string;
  clerkUserId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<{ linkedCount: number }>> {
  try {
    const rows = await dbClient
      .update(clients)
      .set({ clerkUserId, updatedAt: new Date() })
      .where(and(eq(clients.email, email), isNull(clients.clerkUserId)))
      .returning({ id: clients.id });

    const linkedCount = rows.length;
    log.info("Linked clients by email", { clerkUserId, linkedCount });
    return [null, { linkedCount }];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to link clients by email", { clerkUserId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function deleteClient({
  id,
  dbClient = db
}: {
  id: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Client>> {
  try {
    const [row] = await dbClient.delete(clients).where(eq(clients.id, id)).returning();

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Delete returned no rows", { id, errorCode: error.code });
      return [error, null];
    }

    log.info("Deleted client", { id });
    return [null, row];
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as { code: string }).code === "23503") {
      const fkError = new SupabaseServiceError({
        code: "fk_constraint",
        message: "Client has associated projects",
        isFkConstraint: true,
        isRetryable: false
      });
      log.warn("Cannot delete client with associated projects", { id, errorCode: fkError.code });
      return [fkError, null];
    }
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to delete client", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
