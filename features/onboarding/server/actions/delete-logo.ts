"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { type ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";
import { deleteFile, getPathFromPublicUrl } from "~/lib/supabase/storage";

const log = getLogger(["app", "onboarding", "actions"]);

export async function deleteLogo(logoUrl: string): ActionResponse<void> {
  return withRequestContext(async (): ActionResponse<void> => {
    const { userId, isAuthenticated } = await auth();
    if (!isAuthenticated) {
      return { success: false, error: "Nie jesteś zalogowany" };
    }

    const filePath = getPathFromPublicUrl(logoUrl, "logos");
    if (!filePath) {
      return { success: false, error: "Nieprawidłowy URL logo" };
    }

    const [error] = await deleteFile("logos", [filePath]);
    if (error) {
      log.error("Failed to delete logo", { userId, errorCode: error.code });
      return { success: false, error: "Nie udało się usunąć logo" };
    }

    log.info("Logo deleted successfully", { userId });
    return { success: true, data: undefined };
  });
}
