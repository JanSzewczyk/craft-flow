"use server";

import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { type OnboardingState, updateStepData } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import type { TemplateFormData } from "~/features/templates/schemas/template-schema";
import type { RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding", "actions"]);

export async function submitTemplateAction(
  templateConfig: TemplateFormData,
  onboardingState: OnboardingState
): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { contractorId } = onboardingState;
    log.info("Submitting template config", { contractorId });

    const config = await getOnboardingPlanConfig(OnboardingStep.TEMPLATE);
    if (!config) {
      log.error("No active plan found", { contractorId });
      return { error: "Nie znaleziono aktywnego planu", success: false };
    }

    const [error] = await updateStepData({
      contractorId,
      stepData: {
        currentStep: config.nextStep,
        templateConfig
      }
    });
    if (error) {
      log.error("Failed to save template config", { contractorId, errorCode: error.code });
      return { error: "Nie udało się zapisać konfiguracji szablonu", success: false };
    }

    log.info("Template config saved, redirecting to next step", { contractorId, nextStep: config.nextStep });
    redirect(config.nextStep);
  });
}
