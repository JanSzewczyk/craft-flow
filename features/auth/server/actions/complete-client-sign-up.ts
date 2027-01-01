"use server";

import { z } from "zod";

import { clerkClient } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { Role } from "~/features/auth/constants/roles";
import { linkClientsByEmail, updateClient } from "~/features/crm/server/db/mutations";
import { getProjectByPublicToken } from "~/features/projects/server/db/queries";
import { type ActionResponse } from "~/lib/action-types";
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
      return { success: false, error: "Nieprawidłowy identyfikator użytkownika." };
    }

    const client = await clerkClient();
    const user = await client.users.getUser(result.data.userId);
    const primaryEmail = user.primaryEmailAddress?.emailAddress;

    if (!primaryEmail) {
      log.error("No primary email found for user", { userId: result.data.userId });
      return { success: false, error: "Nie udało się dokończyć rejestracji. Brak adresu e-mail." };
    }

    const [metadataError] = await setUserMetadata(result.data.userId, {
      roles: [Role.CLIENT]
    });

    if (metadataError) {
      log.error("Failed to set CLIENT role", { userId: result.data.userId, errorCode: metadataError.code });
      return { success: false, error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później." };
    }

    if (result.data.inviteToken) {
      const [projectErr, project] = await getProjectByPublicToken({ token: result.data.inviteToken });

      if (projectErr) {
        log.warn("Failed to resolve inviteToken to project — falling back to email-only linking", {
          userId: result.data.userId,
          errorCode: projectErr.code
        });
      } else {
        const [updateError] = await updateClient({
          id: project.clientId,
          data: { clerkUserId: result.data.userId, email: primaryEmail }
        });

        if (updateError) {
          log.warn("Failed to link client by inviteToken — falling back to email-only linking", {
            userId: result.data.userId,
            clientId: project.clientId,
            errorCode: updateError.code
          });
        }
      }
    }

    const [linkError] = await linkClientsByEmail({
      email: primaryEmail,
      clerkUserId: result.data.userId
    });

    if (linkError) {
      log.error("Failed to link client records by email — account created but projects may not appear", {
        userId: result.data.userId,
        errorCode: linkError.code
      });
    }

    return { success: true, data: true };
  });
}
