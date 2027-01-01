"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { type CompanyDetailsFormData } from "~/features/contractor/schemas/company-details-schema";
import { updateCompanyProfile } from "~/features/contractor/server";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";
import { setToastCookie } from "~/lib/toast/server/toast.cookie";

import { mapCompanyServiceError } from "./map-service-error";

const log = getLogger(["app", "company", "actions"]);

export async function updateCompanyProfileAction(data: CompanyDetailsFormData): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateCompanyProfileAction" });
      return { success: false, error: "Nie jesteś zalogowany" };
    }

    const [error] = await updateCompanyProfile(userId, data);
    if (error) return mapCompanyServiceError(error);

    await setToastCookie("Dane firmy zostały zaktualizowane");

    redirect("/app/company");
  });
}
