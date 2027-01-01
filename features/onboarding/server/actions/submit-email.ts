"use server";

import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { type EmailFormData } from "~/features/contractor/schemas/email-schema";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { type OnboardingState, updateStepData } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding", "actions"]);

export async function submitEmailAction(emailConfig: EmailFormData, onboardingState: OnboardingState): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { contractorId } = onboardingState;
    log.info("Submitting email config", { contractorId });

    const config = await getOnboardingPlanConfig(OnboardingStep.EMAIL);
    if (!config) {
      log.error("No active plan found", { contractorId });
      return { success: false, error: "Nie znaleziono aktywnego planu" };
    }

    const [error] = await updateStepData({
      contractorId,
      stepData: {
        currentStep: config.nextStep,
        emailConfig
      }
    });
    if (error) {
      log.error("Failed to save email config", { contractorId, errorCode: error.code });
      return { success: false, error: "Nie udało się zapisać konfiguracji e-mail" };
    }

    log.info("Email config saved, redirecting to next step", { contractorId, nextStep: config.nextStep });
    redirect(config.nextStep);
  });
}
