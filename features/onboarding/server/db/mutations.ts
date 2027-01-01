import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { type OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { db, type DbClient } from "~/lib/supabase/db";
import { SupabaseServiceError, categorizeSupabaseError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { type OnboardingState, onboardingState } from "./schema";

const log = getLogger(["app", "onboarding", "db"]);

export async function createOnboardingState({
  contractorId,
  currentStep,
  dbClient = db
}: {
  contractorId: string;
  currentStep: OnboardingStep;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<OnboardingState>> {
  try {
    const rows = await dbClient
      .insert(onboardingState)
      .values({
        contractorId,
        currentStep,
        updatedAt: new Date()
      })
      .onConflictDoUpdate({
        target: onboardingState.contractorId,
        set: {
          currentStep,
          updatedAt: new Date()
        }
      })
      .returning();

    const row = rows[0];
    if (!row) {
      const error = SupabaseServiceError.unknown("Failed to create onboarding state — no row returned");
      log.error("Insert returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Created onboarding state", { contractorId, currentStep });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "OnboardingState");
    log.error("Failed to create onboarding state", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateStepData({
  contractorId,
  stepData,
  dbClient = db
}: {
  contractorId: string;
  stepData: Partial<
    Pick<OnboardingState, "currentStep" | "branding" | "companyDetails" | "emailConfig" | "templateConfig">
  >;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<OnboardingState>> {
  try {
    const [row] = await dbClient
      .update(onboardingState)
      .set({
        ...stepData,
        updatedAt: new Date()
      })
      .where(eq(onboardingState.contractorId, contractorId))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.unknown("Failed to update onboarding state — no row returned");
      log.error("Update returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated step data", { contractorId });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "OnboardingState");
    log.error("Failed to update step data", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function markOnboardingComplete({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<OnboardingState>> {
  try {
    const [row] = await dbClient
      .update(onboardingState)
      .set({
        completed: true,
        completedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(onboardingState.contractorId, contractorId))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.unknown("Failed to mark onboarding state as complete — no row returned");
      log.error("Update returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Marked onboarding complete", { contractorId });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "OnboardingState");
    log.error("Failed to mark onboarding complete", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
