import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { notFound, redirect } from "next/navigation";
import { ContractorDetailsSheet } from "~/features/crm/components";
import { getClientContractor } from "~/features/projects/server/services/projects.service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "client-contractor-sheet", "page"]);

async function loadData({ contractorId }: { contractorId: string }) {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();

    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const [err, contractor] = await getClientContractor({ contractorId, userId });
    if (err) {
      log.error("Failed to load contractor detail", { contractorId, errorCode: err.code, userId });
      notFound();
    }

    log.info("Successfully loaded contractor sheet data", { contractorId, userId });
    return { contractor };
  });
}

export default async function ClientContractorSheetPage({ params }: PageProps<"/client/contractors/[contractorId]">) {
  const { contractorId } = await params;
  const { contractor } = await loadData({ contractorId });

  return <ContractorDetailsSheet contractor={contractor} />;
}
