"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { deleteTemplate } from "~/features/templates/server/services/templates.service";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapTemplateServiceError } from "./map-service-error";

const log = getLogger(["app", "templates", "actions"]);

export async function deleteTemplateAction(id: string): ActionResponse<{ id: string }> {
  return withRequestContext(async (): ActionResponse<{ id: string }> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "deleteTemplateAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error, result] = await deleteTemplate({ contractorId: userId, templateId: id });
    if (error) return mapTemplateServiceError(error);

    revalidatePath("/app/templates");
    return { data: result, message: "Szablon został usunięty", success: true };
  });
}
