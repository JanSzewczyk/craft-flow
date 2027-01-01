import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";

const log = getLogger(["app", "billing", "api"]);

export async function getBillingPeriodStart(userId: string): Promise<Date> {
  try {
    const client = await clerkClient();
    const subscription = await client.billing.getUserBillingSubscription(userId);
    const activeItem = subscription.subscriptionItems.find((item) => !item.canceledAt && !item.endedAt);
    if (activeItem?.periodStart) {
      return new Date(activeItem.periodStart);
    }
  } catch (error) {
    log.warn("Failed to fetch billing period from Clerk — using calendar month fallback", { userId, error });
  }

  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}
