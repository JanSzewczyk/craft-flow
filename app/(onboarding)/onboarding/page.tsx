import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getOnboardingState } from "~/features/onboarding/server/db";
import { getOnboardingPlanConfig } from "~/features/onboarding/server/services/step-service";
import { withRequestContext } from "~/lib/request-context";

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) redirect("/sign-in");

    const [error, state] = await getOnboardingState({ contractorId: userId });

    if (error) {
      const config = await getOnboardingPlanConfig();
      redirect(config ? config.firstStep : "/onboarding/plans");
    }

    return state.currentStep;
  });
}

export default async function OnboardingPage() {
  const currentStep = await loadData();

  redirect(currentStep);
}
