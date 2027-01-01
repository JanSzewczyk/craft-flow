import type { BillingPlan } from "@clerk/backend";
import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { type ClerkServiceResult, categorizeClerkError } from "~/lib/clerk/errors";

const log = getLogger(["app", "billing", "api"]);

/**
 * Fetches all available billing plans from Clerk
 * @returns Tuple [error, data] - error is null on success, data is null on error
 */
export async function getVisibleBillingPlans(): Promise<ClerkServiceResult<Array<BillingPlan>>> {
  try {
    const client = await clerkClient();
    const result = await client.billing.getPlanList({ payerType: "user" });
    const data = result.data.filter((plan) => plan.publiclyVisible);

    log.debug("Fetched billing plans successfully", { totalCount: data.length });
    return [null, data];
  } catch (error) {
    const serviceError = categorizeClerkError(error, "Billing plans");
    log.error("Failed to fetch billing plans", {
      errorCode: serviceError.code,
      isRetryable: serviceError.isRetryable,
      operation: "getBillingPlans"
    });
    return [serviceError, null];
  }
}
