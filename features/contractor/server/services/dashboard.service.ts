import { getLogger } from "@logtape/logtape";

import { CheckCircleIcon, FolderOpenIcon, type LucideIcon } from "lucide-react";
import * as React from "react";
import type { PlanId } from "~/features/billing/constants";
import { detectClerkPlan, getBillingPeriodStart, getPlanById, getPlanFeatures } from "~/features/billing/server";
import { getContractorProfile } from "~/features/contractor/server/db/contractor-profile/queries";
import type { ContractorProfile } from "~/features/contractor/server/db/contractor-profile/schema";
import {
  getCachedActiveProjectsCount,
  getCachedCompletedProjectsThisMonth,
  getCachedRecentActivity,
  type RecentActivityItem
} from "~/features/contractor/server/db/dashboard";
import { getProjectCountStartedSince } from "~/features/projects/server/db";
import type { SupabaseServiceResult } from "~/lib/supabase/errors";

const log = getLogger(["app", "contractor-dashboard", "service"]);

export type DashboardKpiCard = {
  id: string;
  title: string;
  value: string | number;
  variant: "default" | "warning";
  icon: LucideIcon;
};

export type DashboardData = {
  header: {
    contractor: ContractorProfile;
  };
  planLimit: {
    planId: PlanId | null;
    planName: string;
    activeProjectsCount: number;
    projectLimit: number | null;
    periodResetDate: Date;
  };
  recentActivity: Array<RecentActivityItem>;
};

async function _getDashboardData(userId: string): Promise<SupabaseServiceResult<DashboardData>> {
  const [profileError, contractor] = await getContractorProfile({ contractorId: userId });

  if (profileError) {
    log.error("Failed to load contractor profile for dashboard", {
      errorCode: profileError.code,
      isRetryable: profileError.isRetryable,
      userId
    });
    return [profileError, null];
  }

  const periodStart = await getBillingPeriodStart(userId);
  const periodResetDate = new Date(periodStart);
  periodResetDate.setUTCMonth(periodResetDate.getUTCMonth() + 1);

  const [planId, projectsCountResult, recentActivityResult] = await Promise.all([
    detectClerkPlan(),
    getProjectCountStartedSince({ contractorId: userId, since: periodStart }),
    getCachedRecentActivity({ contractorId: userId })
  ]);

  const plan = planId ? getPlanById(planId) : undefined;
  const {
    limitations: { projectsPerMonth: projectLimit }
  } = await getPlanFeatures();

  const [projectsCountError, projectsCount] = projectsCountResult;
  if (projectsCountError) {
    log.warn("Failed to get projects count, using default", {
      errorCode: projectsCountError.code,
      isRetryable: projectsCountError.isRetryable,
      userId
    });
  }

  const [recentActivityError, recentActivity] = recentActivityResult;
  if (recentActivityError) {
    log.warn("Failed to get recent activity, using default", {
      errorCode: recentActivityError.code,
      isRetryable: recentActivityError.isRetryable,
      userId
    });
  }

  return [
    null,
    {
      header: { contractor },
      planLimit: {
        activeProjectsCount: projectsCount ?? 0,
        periodResetDate,
        planId,
        planName: plan?.name ?? "Brak planu",
        projectLimit
      },
      recentActivity: recentActivity ?? []
    }
  ];
}

export const getDashboardData = React.cache(_getDashboardData);

async function _getDashboardKpiCards(userId: string): Promise<SupabaseServiceResult<Array<DashboardKpiCard>>> {
  const [activeProjectsResult, completedThisMonthResult] = await Promise.all([
    getCachedActiveProjectsCount({ contractorId: userId }),
    getCachedCompletedProjectsThisMonth({ contractorId: userId })
  ]);

  const [, activeProjectsCount] = activeProjectsResult;
  const [, completedThisMonth] = completedThisMonthResult;

  return [
    null,
    [
      {
        icon: FolderOpenIcon,
        id: "active-projects",
        title: "Aktywne projekty",
        value: activeProjectsCount ?? 0,
        variant: "default"
      },
      {
        icon: CheckCircleIcon,
        id: "completed-this-month",
        title: "Ukończone w tym miesiącu",
        value: completedThisMonth ?? 0,
        variant: "default"
      }
    ]
  ];
}

export const getDashboardKpiCards = React.cache(_getDashboardKpiCards);
