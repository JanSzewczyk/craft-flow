import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { notFound, redirect } from "next/navigation";
import { ClientDetailsSheet } from "~/features/crm/components/client-details-sheet";
import { updateClientAction } from "~/features/crm/server/actions/update-client.action";
import { getContractorClient } from "~/features/crm/server/services/clients.service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "client-sheet", "page"]);

async function loadData({ id }: { id: string }) {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const [error, client] = await getContractorClient({ clientId: id, contractorId: userId });
    if (error) {
      log.error("Failed to load client detail", { clientId: id, errorCode: error.code, userId });
      notFound();
    }

    log.info("Successfully loaded client detail", { clientId: id, userId });
    return { client };
  });
}

export default async function ClientDetailInterceptedPage({ params }: PageProps<"/app/clients/[id]">) {
  const { id } = await params;
  const { client } = await loadData({ id });

  return <ClientDetailsSheet client={client} onUpdateAction={updateClientAction} />;
}
