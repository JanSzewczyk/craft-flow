import { getLogger } from "@logtape/logtape";

import { and, count, desc, eq, gte } from "drizzle-orm";
import * as React from "react";
import { clients } from "~/features/crm/server/db/schema";
import { projects } from "~/features/projects/server/db/schema";
import { type DbClient, db } from "~/lib/supabase/db";
import { categorizeSupabaseError, type SupabaseServiceResult } from "~/lib/supabase/errors";

const log = getLogger(["app", "contractor-dashboard", "db"]);
const RESOURCE_NAME = "DashboardData";

export type RecentActivityItem = {
  projectId: string;
  projectName: string;
  projectStatus: string;
  clientName: string;
  clientEmail: string;
  lastClientViewAt: Date | null;
  updatedAt: Date;
};

export async function getActiveProjectsCount({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<number>> {
  try {
    const rows = await dbClient
      .select({ value: count() })
      .from(projects)
      .where(and(eq(projects.contractorId, contractorId), eq(projects.status, "ACTIVE")));

    const value = rows[0]?.value ?? 0;
    return [null, value];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get active projects count", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getCompletedProjectsThisMonth({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<number>> {
  try {
    const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const rows = await dbClient
      .select({ value: count() })
      .from(projects)
      .where(
        and(
          eq(projects.contractorId, contractorId),
          eq(projects.status, "COMPLETED"),
          gte(projects.updatedAt, startOfMonth)
        )
      );

    const value = rows[0]?.value ?? 0;
    return [null, value];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get completed projects this month", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getRecentActivity({
  contractorId,
  limit = 5,
  dbClient = db
}: {
  contractorId: string;
  limit?: number;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Array<RecentActivityItem>>> {
  try {
    const rows = await dbClient
      .select({
        clientEmail: clients.email,
        clientName: clients.name,
        lastClientViewAt: projects.lastClientViewAt,
        projectId: projects.id,
        projectName: projects.name,
        projectStatus: projects.status,
        updatedAt: projects.updatedAt
      })
      .from(projects)
      .innerJoin(clients, eq(projects.clientId, clients.id))
      .where(eq(projects.contractorId, contractorId))
      .orderBy(desc(projects.updatedAt))
      .limit(limit);

    return [null, rows];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get recent activity", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export const getCachedActiveProjectsCount = React.cache(getActiveProjectsCount);
export const getCachedCompletedProjectsThisMonth = React.cache(getCompletedProjectsThisMonth);
export const getCachedRecentActivity = React.cache(getRecentActivity);
