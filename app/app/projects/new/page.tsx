import { InfoIcon } from "lucide-react";
import { type Metadata } from "next";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@szum-tech/design-system";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getClientsByContractorId } from "~/features/crm/server/db";
import { CreateProjectForm } from "~/features/projects/components/forms/create-project-form";
import { createProjectAction } from "~/features/projects/server/actions/create-project.action";
import { isProjectActivationAtLimit } from "~/features/projects/server/services/projects.service";
import { getTemplatesByContractor } from "~/features/templates/server/db";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "new-project", "page"]);

export const metadata: Metadata = {
  title: "Nowy projekt"
};

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const [[templatesError, templates], [clientsError, clients], atLimit] = await Promise.all([
      getTemplatesByContractor({ contractorId: userId }),
      getClientsByContractorId({ contractorId: userId }),
      isProjectActivationAtLimit(userId)
    ]);

    if (templatesError) {
      log.error("Failed to load templates", { userId, errorCode: templatesError.code });
      throw templatesError;
    }
    if (clientsError) {
      log.error("Failed to load clients", { userId, errorCode: clientsError.code });
      throw clientsError;
    }

    return {
      templates,
      clients,
      atLimit
    };
  });
}

export default async function NewProjectPage() {
  const { templates, clients, atLimit } = await loadData();

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumb className="mb-2">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/app/dashboard">Craft Flow</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/app/projects">Projekty</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Nowy projekt</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-heading-h1">Nowy projekt</h1>
        <p className="text-lead">Wypełnij poniższe pola, aby utworzyć szkic projektu</p>
      </div>

      {atLimit ? (
        <Alert>
          <InfoIcon className="size-4" />
          <AlertTitle>Osiągnąłeś limit projektów w tym okresie</AlertTitle>
          <AlertDescription>
            Możesz utworzyć projekt w stanie szkicu, ale nie będziesz mógł go uruchomić do momentu resetu licznika.
          </AlertDescription>
        </Alert>
      ) : null}

      <CreateProjectForm clients={clients} templates={templates} onCreateAction={createProjectAction} />
    </div>
  );
}
