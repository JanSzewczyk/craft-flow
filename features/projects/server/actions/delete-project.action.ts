"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { redirect } from "next/navigation";
import { softDeleteProject } from "~/features/projects/server/services/projects.service";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";
import { setToastCookie } from "~/lib/toast/server/toast.cookie";

import { mapProjectServiceError } from "./map-service-error";

const log = getLogger(["app", "projects", "actions"]);

export async function deleteProjectAction(projectId: string): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "deleteProjectAction" });
      return { success: false, error: "Nie jesteś zalogowany" };
    }

    const [error] = await softDeleteProject({ contractorId: userId, projectId });
    if (error) return mapProjectServiceError(error);

    await setToastCookie("Projekt został usunięty");
    redirect("/app/projects");
  });
}
