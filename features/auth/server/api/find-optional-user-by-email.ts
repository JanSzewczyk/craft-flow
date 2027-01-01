import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { categorizeClerkError, type ClerkServiceResult } from "~/lib/clerk/errors";

const log = getLogger(["app", "auth", "api"]);

/**
 * Finds an optional Clerk user by email address.
 * Returns [null, { id: string }] if found, [null, null] if not found.
 */
export async function findOptionalUserByEmail(email: string): Promise<ClerkServiceResult<{ id: string } | null>> {
  try {
    const client = await clerkClient();
    const users = await client.users.getUserList({ emailAddress: [email] });
    const foundUser = users.data[0];

    if (foundUser) {
      return [null, { id: foundUser.id }];
    }

    return [null, null];
  } catch (error) {
    const serviceError = categorizeClerkError(error, "User");
    log.error("Failed to find optional user by email", { errorCode: serviceError.code });
    return [serviceError, null];
  }
}
