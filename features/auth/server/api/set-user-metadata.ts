import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { categorizeClerkError, type ClerkServiceResult } from "~/lib/clerk/errors";

const log = getLogger(["app", "auth", "api"]);

type UserMetadata = {
  roles: Array<string>;
  onboardingComplete?: boolean;
};

export async function setUserMetadata(userId: string, metadata: UserMetadata): Promise<ClerkServiceResult<void>> {
  try {
    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: metadata
    });
    log.info("Set metadata for user", { userId });
    return [null, undefined];
  } catch (error) {
    const serviceError = categorizeClerkError(error, "User metadata");
    log.error("Failed to set user metadata", { userId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
