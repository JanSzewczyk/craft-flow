"use server";

import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { type BrandingFormData } from "~/features/contractor/schemas/branding-schema";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { type OnboardingState, updateStepData } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding", "actions"]);

export async function submitBrandingAction(
  branding: BrandingFormData,
  onboardingState: OnboardingState
): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { contractorId } = onboardingState;
    log.info("Submitting branding", { contractorId });

    const config = await getOnboardingPlanConfig(OnboardingStep.BRANDING);
    if (!config) {
      log.error("No active plan found", { contractorId });
      return { success: false, error: "Nie znaleziono aktywnego planu" };
    }

    const [error] = await updateStepData({
      contractorId,
      stepData: {
        currentStep: config.nextStep,
        branding
      }
    });
    if (error) {
      log.error("Failed to save branding", { contractorId, errorCode: error.code });
      return { success: false, error: "Nie udało się zapisać danych brandingu" };
    }

    log.info("Branding saved, redirecting to next step", { contractorId });
    redirect(config.nextStep);
  });
}
