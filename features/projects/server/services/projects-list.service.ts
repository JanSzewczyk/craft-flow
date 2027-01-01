import { cache } from "react";

import { getLogger } from "@logtape/logtape";
import {
  getProjectListByContractor,
  getProjectCountsByStatus,
  type ProjectListOptions,
  type ProjectListResult
} from "~/features/projects/server/db";
import { type ProjectCountsByStatus } from "~/features/projects/server/db/queries";
import { type SupabaseServiceResult } from "~/lib/supabase/errors";

const log = getLogger(["app", "projects-list", "service"]);

async function _getProjectList(
  userId: string,
  options: ProjectListOptions
): Promise<SupabaseServiceResult<ProjectListResult>> {
  // The search text may hold a name or an email
  const { search, ...filters } = options;
  log.info("Loading project list", { userId, ...filters, hasSearch: Boolean(search) });
  return getProjectListByContractor({ contractorId: userId, options });
}

async function _getProjectStatusCounts(userId: string): Promise<SupabaseServiceResult<ProjectCountsByStatus>> {
  log.info("Loading project status counts", { userId });
  return getProjectCountsByStatus({ contractorId: userId });
}

export const getCachedProjectList = cache(_getProjectList);
export const getCachedProjectStatusCounts = cache(_getProjectStatusCounts);
