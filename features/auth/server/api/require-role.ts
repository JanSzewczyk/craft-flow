import "server-only";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import type { Role } from "~/features/auth/constants/roles";
import { ClerkServiceError, type ClerkServiceResult, categorizeClerkError } from "~/lib/clerk/errors";

const log = getLogger(["app", "auth", "api"]);

/**
 * Require that the user holds at least one of the specified roles.
 * Returns a `ClerkServiceResult<void>` tuple — [error, null] if check fails, [null, undefined] on success.
 *
 * @example
 * const [roleErr] = await requireRole(userId, [Role.CONTRACTOR]);
 * if (roleErr) return [roleErr, null];
 */
export async function requireRole(userId: string, roles: Array<Role>): Promise<ClerkServiceResult<void>> {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const userRoles = user.publicMetadata.roles ?? [];

    if (!roles.some((r) => userRoles.includes(r))) {
      log.warn("User missing required role", { requiredRoles: roles, userId });
      return [ClerkServiceError.permissionDenied(`Required roles: ${roles.join(", ")}`), null];
    }

    return [null, undefined];
  } catch (error) {
    const serviceError = categorizeClerkError(error, "User");
    log.error("Failed to verify role", { errorCode: serviceError.code, userId });
    return [serviceError, null];
  }
}
