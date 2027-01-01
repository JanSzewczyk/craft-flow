"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";
import { getPublicUrl, uploadFile } from "~/lib/supabase/storage";

const log = getLogger(["app", "branding", "actions"]);

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/svg+xml"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

export async function uploadLogoAction(formData: FormData): ActionResponse<{ url: string }> {
  return withRequestContext(async (): ActionResponse<{ url: string }> => {
    const { userId, isAuthenticated } = await auth();
    if (!isAuthenticated) {
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { error: "Brak pliku", success: false };
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return { error: "Dozwolone formaty: PNG, JPG, SVG", success: false };
    }

    if (file.size > MAX_SIZE) {
      return { error: "Maksymalny rozmiar pliku to 2MB", success: false };
    }

    const buffer = await file.arrayBuffer();
    const extension = file.name.split(".").pop() ?? "png";
    const path = `${userId}/logo.${extension}`;

    const [error] = await uploadFile("logos", path, buffer, {
      contentType: file.type,
      upsert: true
    });

    if (error) {
      log.error("Failed to upload logo", { errorCode: error.code, userId });
      return { error: "Nie udało się przesłać logo", success: false };
    }

    const url = getPublicUrl("logos", path);
    log.info("Logo uploaded successfully", { userId });
    return { data: { url }, success: true };
  });
}
