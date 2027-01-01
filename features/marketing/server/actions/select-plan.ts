"use server";

import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { type PlanId, PLANS } from "~/features/billing/constants";
import { getVisibleBillingPlans } from "~/features/billing/server";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "marketing", "actions"]);

/**
 * Server action to handle plan selection from pricing page
 * Validates planId against Clerk billing plans and local plans list
 * Redirects to sign-up page with selected plan
 *
 * @param planId - The ID of the selected plan
 * @returns RedirectAction - redirects on success, returns error on failure
 */
export async function selectPlan(planId: string): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const [clerkError, clerkPlansResult] = await getVisibleBillingPlans();

    if (clerkError) {
      log.error("Error fetching billing plans from Clerk during plan selection", { planId, error: clerkError });
      return {
        success: false,
        error: "Invalid plan selected. Please choose a valid plan."
      };
    }

    const clerkPlanIds = clerkPlansResult?.map((plan) => plan.slug) ?? [];
    const localPlanIds: PlanId[] = PLANS.map((plan) => plan.id);

    const isValidClerkPlan = clerkPlanIds.includes(planId);
    const isValidLocalPlan = localPlanIds.includes(planId as PlanId);

    if (!isValidLocalPlan) {
      log.warn("Invalid plan ID provided - not in local plans list", { planId, localPlanIds, clerkPlanIds });
      return {
        success: false,
        error: "Invalid plan selected. Please choose a valid plan."
      };
    }

    if (!isValidClerkPlan && isValidLocalPlan && !clerkError) {
      log.warn("Plan ID valid in local config but not found in Clerk billing plans - using local config", {
        planId,
        localPlanIds,
        clerkPlanIds
      });
    }

    log.info("Plan selected, redirecting to sign-up", { planId, isValidClerkPlan, isValidLocalPlan });

    redirect(`/sign-up?plan=${planId}`);
  });
}
