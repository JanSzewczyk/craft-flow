"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { deleteClient } from "~/features/crm/server/services/clients.service";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapClientServiceError } from "./map-service-error";

const log = getLogger(["app", "crm", "actions"]);

export async function deleteClientAction(id: string): ActionResponse<{ id: string }> {
  return withRequestContext(async (): ActionResponse<{ id: string }> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "deleteClientAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error, result] = await deleteClient({ clientId: id, contractorId: userId });
    if (error) return mapClientServiceError(error);

    revalidatePath("/app/clients");
    return { data: result, message: "Klient został usunięty", success: true };
  });
}
