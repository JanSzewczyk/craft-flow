"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import type { TemplateFormData } from "~/features/templates/schemas/template-schema";
import { updateTemplate } from "~/features/templates/server/services/templates.service";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import type { Template } from "../db/schema";

import { mapTemplateServiceError } from "./map-service-error";

const log = getLogger(["app", "templates", "actions"]);

export async function updateTemplateAction(id: string, data: TemplateFormData): ActionResponse<Template> {
  return withRequestContext(async (): ActionResponse<Template> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateTemplateAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error, template] = await updateTemplate({ contractorId: userId, formData: data, templateId: id });
    if (error) return mapTemplateServiceError(error);

    revalidatePath("/app/templates");
    return { data: template, message: "Szablon został zapisany", success: true };
  });
}
