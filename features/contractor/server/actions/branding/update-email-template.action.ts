"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { type EmailFormData } from "~/features/contractor/schemas/email-schema";
import { type EmailTemplate } from "~/features/contractor/server/db/email-templates/schema";
import { saveEmailTemplate } from "~/features/contractor/server/services/branding.service";
import { type ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapBrandingServiceError } from "./map-service-error";

const log = getLogger(["app", "branding", "actions"]);

export async function updateEmailTemplateAction(data: EmailFormData): ActionResponse<EmailTemplate> {
  return withRequestContext(async (): ActionResponse<EmailTemplate> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateEmailTemplateAction" });
      return { success: false, error: "Nie jesteś zalogowany" };
    }

    const [error, template] = await saveEmailTemplate({ contractorId: userId, data });
    if (error) return mapBrandingServiceError(error);

    revalidatePath("/app/email-notifications");
    return { success: true, data: template, message: "Szablon e-mail został zapisany" };
  });
}
