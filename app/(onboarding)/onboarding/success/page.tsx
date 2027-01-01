import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { OnboardingSuccess } from "~/features/onboarding/components/onboarding-success";
import { getOnboardingState } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding-success", "page"]);

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) redirect("/sign-in");

    const config = await getOnboardingPlanConfig();
    if (!config) throw new Error("onboarding branding page data is missing");

    const [error, state] = await getOnboardingState({ contractorId: userId });
    if (error) {
      log.error("Failed to load onboarding data", {
        errorCode: error.code,
        isRetryable: error.isRetryable,
        userId
      });
      throw error;
    }
    if (!state.completed) redirect("/onboarding");

    const companyName = state.companyDetails?.companyName ?? "";
    const templateSteps = state.templateConfig?.steps ?? [];
    const hasBranding = !!(state.branding?.logoUrl || state.branding?.brandColor);
    const hasEmail = !!state.emailConfig;

    return { companyName, features: config.features, hasBranding, hasEmail, plan: config.plan, templateSteps };
  });
}

export default async function SuccessPage() {
  const { plan, features, companyName, hasBranding, hasEmail, templateSteps } = await loadData();

  return (
    <OnboardingSuccess
      companyName={companyName}
      features={features}
      hasBranding={hasBranding}
      hasEmail={hasEmail}
      plan={plan}
      templateCount={templateSteps.length}
    />
  );
}
