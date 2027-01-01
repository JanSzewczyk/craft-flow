"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";
import { deleteFile, getPathFromPublicUrl } from "~/lib/supabase/storage";

const log = getLogger(["app", "onboarding", "actions"]);

export async function deleteLogo(logoUrl: string): ActionResponse<void> {
  return withRequestContext(async (): ActionResponse<void> => {
    const { userId, isAuthenticated } = await auth();
    if (!isAuthenticated) {
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const filePath = getPathFromPublicUrl(logoUrl, "logos");
    if (!filePath) {
      return { error: "Nieprawidłowy URL logo", success: false };
    }

    const [error] = await deleteFile("logos", [filePath]);
    if (error) {
      log.error("Failed to delete logo", { errorCode: error.code, userId });
      return { error: "Nie udało się usunąć logo", success: false };
    }

    log.info("Logo deleted successfully", { userId });
    return { data: undefined, success: true };
  });
}
