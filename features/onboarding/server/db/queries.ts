import { cache } from "react";

import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { onboardingState, type OnboardingState } from "./schema";

const log = getLogger(["app", "onboarding", "db"]);
const RESOURCE_NAME = "OnboardingState";

export async function getOnboardingState({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<OnboardingState>> {
  try {
    const rows = await dbClient.select().from(onboardingState).where(eq(onboardingState.contractorId, contractorId));
    const row = rows[0];
    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Onboarding State not found", { contractorId, errorCode: error.code });
      return [error, null];
    }
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get onboarding state", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export const getCachedOnboardingState = cache(getOnboardingState);
