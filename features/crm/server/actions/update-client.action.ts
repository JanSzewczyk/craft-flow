"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import type { ClientFormData } from "~/features/crm/schemas/client-schema";
import { updateClient } from "~/features/crm/server/services/clients.service";
import type { Client } from "~/features/crm/types/client";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { mapClientServiceError } from "./map-service-error";

const log = getLogger(["app", "crm", "actions"]);

export async function updateClientAction(id: string, data: ClientFormData): ActionResponse<Client> {
  return withRequestContext(async (): ActionResponse<Client> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthenticated access attempt", { operation: "updateClientAction" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const [error, client] = await updateClient({ clientId: id, contractorId: userId, data });
    if (error) return mapClientServiceError(error);

    revalidatePath("/app/clients");
    return { data: client, message: "Dane klienta zostały zaktualizowane", success: true };
  });
}
