"use server";

import { getLogger } from "@logtape/logtape";
import { z } from "zod";
import { Role } from "~/features/auth/constants/roles";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { setUserMetadata } from "../api/set-user-metadata";

const log = getLogger(["app", "auth", "actions"]);

const completeSignUpSchema = z.object({
  userId: z.string().trim().min(1, "User ID is required")
});

export async function completeSignUp(userId: string): ActionResponse<true> {
  return withRequestContext(async (): ActionResponse<true> => {
    const result = completeSignUpSchema.safeParse({ userId });

    if (!result.success) {
      return {
        error: "Invalid user ID provided.",
        success: false
      };
    }

    const [error] = await setUserMetadata(result.data.userId, {
      onboardingComplete: false,
      roles: [Role.CONTRACTOR]
    });

    if (error) {
      log.error("Failed to complete sign-up", { errorCode: error.code, userId: result.data.userId });
      return {
        error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później.",
        success: false
      };
    }

    return { data: true, success: true };
  });
}
