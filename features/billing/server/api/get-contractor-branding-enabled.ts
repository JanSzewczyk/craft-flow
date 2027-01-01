import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { PLANS } from "~/features/billing/constants/plans";

const log = getLogger(["app", "billing", "api"]);

export async function getContractorBrandingEnabled(contractorId: string): Promise<boolean> {
  try {
    const client = await clerkClient();
    const subscription = await client.billing.getUserBillingSubscription(contractorId);
    const activeItem = subscription.subscriptionItems.find((item) => !item.canceledAt && !item.endedAt);

    if (!activeItem?.planId) return false;

    const plan = PLANS.find((p) => p.clerkSlug === activeItem.planId);
    return plan?.limits.branding ?? false;
  } catch (err) {
    log.warn("Failed to fetch branding plan from Clerk — defaulting to no branding", { contractorId, error: err });
    return false;
  }
}
