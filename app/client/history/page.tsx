import * as React from "react";

import { type Metadata } from "next";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@szum-tech/design-system";
import { redirect } from "next/navigation";
import { ClientProjectCard, ClientProjectsEmptyState, ClientProjectsNav } from "~/features/crm/components";
import { getClientProjects } from "~/features/projects/server/services/projects.service";
import { ProjectStatus } from "~/features/projects/types/project";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "client-history", "page"]);

export const metadata: Metadata = { title: "Historia projektów" };

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();

    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const [projErr, projects] = await getClientProjects({
      userId,
      statuses: [ProjectStatus.COMPLETED, ProjectStatus.ARCHIVED]
    });
    if (projErr) {
      log.error("Failed to load history projects", { userId, errorCode: projErr.code });
      throw projErr;
    }

    log.info("Successfully loaded history projects", { userId, projectCount: projects.length });
    return { projects };
  });
}

export default async function ClientHistoryPage() {
  const { projects } = await loadData();

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumb className="mb-2">
          <BreadcrumbList>
            <BreadcrumbItem>
              <span className="text-muted-foreground">CraftFlow</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Historia projektów</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-heading-h1">Historia projektów</h1>
      </div>

      <ClientProjectsNav />

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ClientProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <ClientProjectsEmptyState context="history" />
      )}
    </div>
  );
}
