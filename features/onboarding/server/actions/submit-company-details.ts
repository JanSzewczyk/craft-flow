"use server";

import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { type CompanyDetailsFormData } from "~/features/onboarding/schemas";
import { type OnboardingState, updateStepData } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding", "actions"]);

export async function submitCompanyDetailsAction(
  companyDetails: CompanyDetailsFormData,
  onboardingState: OnboardingState
): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { contractorId } = onboardingState;
    log.info("Submitting company details", { contractorId });

    const config = await getOnboardingPlanConfig(OnboardingStep.COMPANY_DETAILS);
    if (!config) {
      log.error("No active plan found", { contractorId });
      return { success: false, error: "Nie znaleziono aktywnego planu" };
    }

    const [error] = await updateStepData({
      contractorId,
      stepData: {
        currentStep: config.nextStep,
        companyDetails
      }
    });
    if (error) {
      log.error("Failed to save company details", { contractorId, errorCode: error.code });
      return { success: false, error: "Nie udało się zapisać danych firmy" };
    }

    log.info("Company details saved, redirecting to next step", { contractorId, nextStep: config.nextStep });
    redirect(config.nextStep);
  });
}
