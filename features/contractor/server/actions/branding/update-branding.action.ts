"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { type BrandingFormData } from "~/features/contractor/schemas/branding-schema";
import { type BrandingData, updateBranding } from "~/features/contractor/server/services/branding.service";
import { type ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapBrandingServiceError } from "./map-service-error";

const log = getLogger(["app", "branding", "actions"]);

export async function updateBrandingAction(data: BrandingFormData): ActionResponse<BrandingData> {
  return withRequestContext(async (): ActionResponse<BrandingData> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateBrandingAction" });
      return { success: false, error: "Nie jesteś zalogowany" };
    }

    const [error, branding] = await updateBranding({ contractorId: userId, data });
    if (error) return mapBrandingServiceError(error);

    revalidatePath("/app/branding");
    return { success: true, data: branding, message: "Branding został zaktualizowany" };
  });
}
