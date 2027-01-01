import { getLogger } from "@logtape/logtape";
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import type { Client, ClientListItem, ClientListOptions, ClientListResult } from "~/features/crm/types/client";
import { type DbClient, db } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";
import { projects } from "~/lib/supabase/schema";

import { clients } from "./schema";

const log = getLogger(["app", "crm", "db"]);

export type { ClientListItem, ClientListOptions, ClientListResult };

export async function getClientsByContractorId({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Array<Client>>> {
  try {
    const rows = await dbClient.select().from(clients).where(eq(clients.contractorId, contractorId));
    return [null, rows];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Client");
    log.error("Failed to get clients", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getClientById({
  id,
  dbClient = db
}: {
  id: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Client>> {
  try {
    const rows = await dbClient.select().from(clients).where(eq(clients.id, id));
    const row = rows[0];

    if (!row) {
      const error = SupabaseServiceError.notFound("Client");
      log.error("Client not found", { errorCode: error.code, id });
      return [error, null];
    }

    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Client");
    log.error("Failed to get client", { errorCode: serviceError.code, id });
    return [serviceError, null];
  }
}

export async function getClientListByContractorId({
  contractorId,
  options,
  dbClient = db
}: {
  contractorId: string;
  options: ClientListOptions;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ClientListResult>> {
  try {
    const { search, page, perPage } = options;
    const offset = (page - 1) * perPage;

    const conditions = [eq(clients.contractorId, contractorId)];

    if (search) {
      conditions.push(or(ilike(clients.name, `%${search}%`), ilike(clients.email, `%${search}%`))!);
    }

    const whereClause = and(...conditions)!;

    const projectCountSubquery = dbClient
      .select({
        clientId: projects.clientId,
        projectCount: count().as("project_count")
      })
      .from(projects)
      .groupBy(projects.clientId)
      .as("project_counts");

    const [rows, countResult] = await Promise.all([
      dbClient
        .select({
          clerkUserId: clients.clerkUserId,
          contractorId: clients.contractorId,
          createdAt: clients.createdAt,
          email: clients.email,
          id: clients.id,
          name: clients.name,
          phone: clients.phone,
          projectCount: sql<number>`coalesce(${projectCountSubquery.projectCount}, 0)`
        })
        .from(clients)
        .leftJoin(projectCountSubquery, eq(clients.id, projectCountSubquery.clientId))
        .where(whereClause)
        .orderBy(desc(clients.createdAt))
        .limit(perPage)
        .offset(offset),
      dbClient.select({ value: count() }).from(clients).where(whereClause)
    ]);

    const totalCount = countResult[0]?.value ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

    const items: Array<ClientListItem> = rows.map((row) => ({
      clerkUserId: row.clerkUserId,
      contractorId: row.contractorId,
      createdAt: row.createdAt,
      email: row.email,
      hasProjects: row.projectCount > 0,
      id: row.id,
      name: row.name,
      phone: row.phone
    }));

    return [
      null,
      {
        items,
        pagination: {
          currentPage: page,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          perPage,
          totalCount,
          totalPages
        }
      }
    ];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Client");
    log.error("Failed to get client list", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getClientCountByContractorId({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<number>> {
  try {
    const [row] = await dbClient.select({ value: count() }).from(clients).where(eq(clients.contractorId, contractorId));

    return [null, row?.value ?? 0];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Client");
    log.error("Failed to count clients", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getOptionalClientByContractorIdAndEmail({
  contractorId,
  email,
  dbClient = db
}: {
  contractorId: string;
  email: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Client | null>> {
  try {
    const [row] = await dbClient
      .select()
      .from(clients)
      .where(and(eq(clients.contractorId, contractorId), eq(clients.email, email)));

    if (!row) {
      log.warn("Client not found", { contractorId });
      return [null, null];
    }

    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Client");
    log.error("Failed to get client", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getClientsByClerkUserId({
  clerkUserId,
  dbClient = db
}: {
  clerkUserId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Array<Client>>> {
  try {
    const rows = await dbClient.select().from(clients).where(eq(clients.clerkUserId, clerkUserId));
    return [null, rows];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Client");
    log.error("Failed to get clients by clerkUserId", { clerkUserId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
