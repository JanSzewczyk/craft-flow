import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { StepperContent } from "@szum-tech/design-system";
import { notFound, redirect } from "next/navigation";
import { CompanyDetailsForm } from "~/features/onboarding/components/forms/company-details-form";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { type CompanyDetailsFormData } from "~/features/onboarding/schemas";
import { submitCompanyDetailsAction } from "~/features/onboarding/server/actions/submit-company-details";
import { createOnboardingState, getCachedOnboardingState } from "~/features/onboarding/server/db";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding-company-details", "page"]);

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }
    log.info("Loading onboarding company-details page data", { userId });

    const [onboardingError, onboarding] = await getCachedOnboardingState({ contractorId: userId });
    if (onboardingError && !onboardingError.isNotFound) {
      log.error("Failed to load onboarding data", {
        userId,
        errorCode: onboardingError.code,
        isRetryable: onboardingError.isRetryable
      });
      throw onboardingError;
    }

    let onboardingData = onboarding;

    if (onboardingError && onboardingError.isNotFound) {
      const [error, createdOnboarding] = await createOnboardingState({
        contractorId: userId,
        currentStep: OnboardingStep.COMPANY_DETAILS
      });
      if (error) {
        log.error("Failed to create onboarding state for new user", {
          userId,
          errorCode: error.code,
          isRetryable: error.isRetryable
        });
        throw error;
      }
      onboardingData = createdOnboarding;
    }

    if (!onboardingData) {
      log.error("Onboarding data is null after handling not found case", { userId });
      notFound();
    }

    log.info("Successfully loaded page data", { userId });
    return { onboardingState: onboardingData };
  });
}

export default async function CompanyDetailsPage() {
  const { onboardingState } = await loadData();

  async function handleSubmitBudgetConfiguration(formData: CompanyDetailsFormData) {
    "use server";
    return await submitCompanyDetailsAction(formData, onboardingState);
  }

  return (
    <StepperContent value={OnboardingStep.COMPANY_DETAILS}>
      <div className="mb-8 text-center">
        <h1 className="text-heading-h2 text-foreground">Opowiedz nam o swoim warsztacie</h1>
        <p className="text-muted-foreground text-body-sm mt-2">
          Te dane pojawią się na Twoich fakturach i w portalu klienta
        </p>
      </div>

      <CompanyDetailsForm
        defaultValues={onboardingState.companyDetails}
        onContinueAction={handleSubmitBudgetConfiguration}
      />
    </StepperContent>
  );
}
