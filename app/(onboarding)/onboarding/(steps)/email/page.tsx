import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { StepperContent } from "@szum-tech/design-system";
import { redirect } from "next/navigation";
import { EmailForm } from "~/features/onboarding/components/forms/email-form";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { type EmailFormData } from "~/features/onboarding/schemas";
import { submitEmailAction } from "~/features/onboarding/server/actions/submit-email";
import { getCachedOnboardingState } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding-email", "page"]);

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }
    log.info("Loading onboarding email page data", { userId });

    const config = await getOnboardingPlanConfig(OnboardingStep.EMAIL);
    if (!config) throw new Error("onboarding branding page data is missing");

    const [onboardingError, onboarding] = await getCachedOnboardingState({ contractorId: userId });
    if (onboardingError) {
      log.error("Failed to load onboarding data", {
        userId,
        errorCode: onboardingError.code,
        isRetryable: onboardingError.isRetryable
      });
      throw onboardingError;
    }

    log.info("Successfully loaded email page data", { userId });
    return { onboardingState: onboarding, config };
  });
}

export default async function EmailPage() {
  const { onboardingState, config } = await loadData();

  async function handleBack() {
    "use server";
    redirect(config.previousStep);
  }

  async function handleSubmitEmail(formData: EmailFormData) {
    "use server";
    return await submitEmailAction(formData, onboardingState);
  }

  return (
    <StepperContent value={OnboardingStep.EMAIL}>
      <div className="mb-8 text-center">
        <h1 className="text-heading-h2 text-foreground">Przywitaj swoich klientów</h1>
        <p className="text-muted-foreground text-body-sm mt-2">
          Ten e-mail zostanie wysłany automatycznie, gdy opublikujesz projekt
        </p>
      </div>

      <EmailForm
        defaultValues={onboardingState.emailConfig}
        onContinueAction={handleSubmitEmail}
        onBackAction={handleBack}
      />
    </StepperContent>
  );
}
