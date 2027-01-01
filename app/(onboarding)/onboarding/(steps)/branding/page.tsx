import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { StepperContent } from "@szum-tech/design-system";
import { redirect } from "next/navigation";
import { uploadLogoAction as uploadLogo } from "~/features/contractor/server/actions/branding/upload-logo.action";
import { BrandingView } from "~/features/onboarding/components/branding-view";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import type { BrandingFormData } from "~/features/onboarding/schemas";
import { deleteLogo } from "~/features/onboarding/server/actions/delete-logo";
import { submitBrandingAction } from "~/features/onboarding/server/actions/submit-branding";
import { getCachedOnboardingState } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding-branding", "page"]);

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }
    log.info("Loading onboarding branding page data", { userId });

    const config = await getOnboardingPlanConfig(OnboardingStep.BRANDING);
    if (!config) throw new Error("onboarding branding page data is missing");
    if (config.wasRedirected) {
      log.info("Plan does not include branding, redirecting", { planId: config.plan.id, userId });
      redirect(config.currentStep);
    }

    const [onboardingError, onboardingState] = await getCachedOnboardingState({ contractorId: userId });
    if (onboardingError) {
      if (onboardingError.isNotFound) {
        log.warn("No onboarding state found, redirecting to first step", { userId });
        redirect(config.firstStep);
      } else {
        log.error("Failed to load onboarding data", {
          errorCode: onboardingError.code,
          isRetryable: onboardingError.isRetryable,
          userId
        });
        throw onboardingError;
      }
    }

    log.info("Successfully loaded branding page data", { userId });
    return { config, onboardingState };
  });
}

export default async function BrandingPage() {
  const { onboardingState, config } = await loadData();

  async function handleBack() {
    "use server";
    redirect(config.previousStep);
  }

  async function handleSubmitBranding(formData: BrandingFormData) {
    "use server";
    return await submitBrandingAction(formData, onboardingState);
  }

  return (
    <StepperContent value={OnboardingStep.BRANDING}>
      <div className="mb-8 text-center">
        <h1 className="text-heading-h2 text-foreground">Twoja Marka, Twój Styl</h1>
        <p className="text-muted-foreground text-body-sm mt-2">Wgraj logo i wybierz kolor przewodni swojego portalu</p>
      </div>

      <BrandingView
        defaultValues={onboardingState?.branding}
        deleteLogoAction={deleteLogo}
        onBackAction={handleBack}
        onContinueAction={handleSubmitBranding}
        uploadLogoAction={uploadLogo}
      />
    </StepperContent>
  );
}
