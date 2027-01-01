"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { updateStepCompletion } from "~/features/projects/server/services/projects.service";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapProjectServiceError } from "./map-service-error";

const log = getLogger(["app", "projects", "actions"]);

export async function updateStepCompletionAction(
  stepId: string,
  projectId: string,
  isCompleted: boolean
): ActionResponse<void> {
  return withRequestContext(async (): ActionResponse<void> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateStepCompletionAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error] = await updateStepCompletion({ contractorId: userId, isCompleted, projectId, stepId });
    if (error) return mapProjectServiceError(error);

    revalidatePath(`/app/projects/${projectId}`);
    return { data: undefined, success: true };
  });
}
