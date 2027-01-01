"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProjectFormData } from "~/features/projects/schemas/project-schema";
import { createProject } from "~/features/projects/server/services/projects.service";
import type { RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";
import { setToastCookie } from "~/lib/toast/server/toast.cookie";

import { mapProjectServiceError } from "./map-service-error";

const log = getLogger(["app", "projects", "actions"]);

export async function createProjectAction(data: ProjectFormData): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "createProjectAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error, project] = await createProject({ contractorId: userId, formData: data });
    if (error) return mapProjectServiceError(error);

    revalidatePath("/app/projects");
    await setToastCookie("Projekt został utworzony pomyślnie");
    redirect(`/app/projects/${project.id}`);
  });
}
