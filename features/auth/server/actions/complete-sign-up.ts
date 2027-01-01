"use server";

import { z } from "zod";

import { getLogger } from "@logtape/logtape";
import { Role } from "~/features/auth/constants/roles";
import { type ActionResponse } from "~/lib/action-types";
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
        success: false,
        error: "Invalid user ID provided."
      };
    }

    const [error] = await setUserMetadata(result.data.userId, {
      roles: [Role.CONTRACTOR],
      onboardingComplete: false
    });

    if (error) {
      log.error("Failed to complete sign-up", { userId: result.data.userId, errorCode: error.code });
      return {
        success: false,
        error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później."
      };
    }

    return { success: true, data: true };
  });
}
