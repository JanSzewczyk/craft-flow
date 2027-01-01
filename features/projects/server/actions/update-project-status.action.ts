"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { updateProjectStatus } from "~/features/projects/server/services/projects.service";
import { ProjectStatus } from "~/features/projects/types/project";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapProjectServiceError } from "./map-service-error";

const log = getLogger(["app", "projects", "actions"]);

export async function updateProjectStatusAction(
  projectId: string,
  newStatus: Extract<ProjectStatus, "ACTIVE" | "COMPLETED">
): ActionResponse<void> {
  return withRequestContext(async (): ActionResponse<void> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateProjectStatusAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error] = await updateProjectStatus({ contractorId: userId, newStatus, projectId });
    if (error) return mapProjectServiceError(error);

    revalidatePath(`/app/projects/${projectId}`);
    revalidatePath("/app/projects");

    const messages: Record<Extract<ProjectStatus, "ACTIVE" | "COMPLETED">, string> = {
      [ProjectStatus.ACTIVE]: "Projekt został aktywowany",
      [ProjectStatus.COMPLETED]: "Projekt został zakończony"
    };

    return { data: undefined, message: messages[newStatus], success: true };
  });
}
