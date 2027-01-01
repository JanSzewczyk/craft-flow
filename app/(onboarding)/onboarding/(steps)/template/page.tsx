import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { StepperContent } from "@szum-tech/design-system";
import { redirect } from "next/navigation";
import { TemplateForm } from "~/features/onboarding/components/forms/template-form";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { submitTemplateAction } from "~/features/onboarding/server/actions/submit-template";
import { getCachedOnboardingState } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import type { TemplateFormData } from "~/features/templates/schemas/template-schema";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding-template", "page"]);

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }
    log.info("Loading onboarding template page data", { userId });

    const config = await getOnboardingPlanConfig(OnboardingStep.TEMPLATE);
    if (!config) throw new Error("onboarding branding page data is missing");

    const [onboardingError, onboardingState] = await getCachedOnboardingState({ contractorId: userId });
    if (onboardingError) {
      log.error("Failed to load onboarding data", {
        errorCode: onboardingError.code,
        isRetryable: onboardingError.isRetryable,
        userId
      });
      throw onboardingError;
    }

    log.info("Successfully loaded template page data", { userId });
    return { config, onboardingState };
  });
}

export default async function TemplatePage() {
  const { onboardingState, config } = await loadData();

  async function handleBack() {
    "use server";
    redirect(config.previousStep);
  }

  async function handleSubmitTemplate(formData: TemplateFormData) {
    "use server";
    return await submitTemplateAction(formData, onboardingState);
  }

  return (
    <StepperContent value={OnboardingStep.TEMPLATE}>
      <div className="mb-8 text-center">
        <h1 className="text-heading-h2 text-foreground">Zdefiniuj swój proces</h1>
        <p className="text-muted-foreground text-body-sm mt-2">Z jakich kroków zazwyczaj składa się Twoje zlecenie?</p>
      </div>

      <TemplateForm
        defaultValues={onboardingState.templateConfig}
        onBackAction={handleBack}
        onContinueAction={handleSubmitTemplate}
      />
    </StepperContent>
  );
}
