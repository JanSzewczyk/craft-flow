"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { z } from "zod";
import { Role } from "~/features/auth/constants/roles";
import { linkClientsByEmail, updateClient } from "~/features/crm/server/db/mutations";
import { getProjectByPublicToken } from "~/features/projects/server/db/queries";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { setUserMetadata } from "../api/set-user-metadata";

const log = getLogger(["app", "auth", "actions"]);

const completeClientSignUpSchema = z.object({
  inviteToken: z.string().min(1).nullable(),
  userId: z.string().min(1, "User ID is required")
});

export async function completeClientSignUp({
  inviteToken,
  userId
}: {
  inviteToken: string | null;
  userId: string;
}): ActionResponse<true> {
  return withRequestContext(async (): ActionResponse<true> => {
    const result = completeClientSignUpSchema.safeParse({ inviteToken, userId });

    if (!result.success) {
      return { error: "Nieprawidłowy identyfikator użytkownika.", success: false };
    }

    const client = await clerkClient();
    const user = await client.users.getUser(result.data.userId);
    const primaryEmail = user.primaryEmailAddress?.emailAddress;

    if (!primaryEmail) {
      log.error("No primary email found for user", { userId: result.data.userId });
      return { error: "Nie udało się dokończyć rejestracji. Brak adresu e-mail.", success: false };
    }

    const [metadataError] = await setUserMetadata(result.data.userId, {
      roles: [Role.CLIENT]
    });

    if (metadataError) {
      log.error("Failed to set CLIENT role", { errorCode: metadataError.code, userId: result.data.userId });
      return { error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później.", success: false };
    }

    if (result.data.inviteToken) {
      const [projectErr, project] = await getProjectByPublicToken({ token: result.data.inviteToken });

      if (projectErr) {
        log.warn("Failed to resolve inviteToken to project — falling back to email-only linking", {
          errorCode: projectErr.code,
          userId: result.data.userId
        });
      } else {
        const [updateError] = await updateClient({
          data: { clerkUserId: result.data.userId, email: primaryEmail },
          id: project.clientId
        });

        if (updateError) {
          log.warn("Failed to link client by inviteToken — falling back to email-only linking", {
            clientId: project.clientId,
            errorCode: updateError.code,
            userId: result.data.userId
          });
        }
      }
    }

    const [linkError] = await linkClientsByEmail({
      clerkUserId: result.data.userId,
      email: primaryEmail
    });

    if (linkError) {
      log.error("Failed to link client records by email — account created but projects may not appear", {
        errorCode: linkError.code,
        userId: result.data.userId
      });
    }

    return { data: true, success: true };
  });
}
