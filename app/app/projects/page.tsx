import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Skeleton
} from "@szum-tech/design-system";
import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import * as React from "react";
import { SearchInput } from "~/components/ui/search-input";
import { ProjectsPagination } from "~/features/projects/components/projects-pagination";
import { ProjectsTable } from "~/features/projects/components/projects-table";
import { ProjectsTabsNav } from "~/features/projects/components/projects-tabs-nav";
import { TabCount } from "~/features/projects/components/tab-count";
import { getCachedProjectList } from "~/features/projects/server/services/projects-list.service";
import { isFilterableStatus, ProjectStatusFilter } from "~/features/projects/types/project-filter";
import { withRequestContext } from "~/lib/request-context";
import { parseSearchParams } from "~/utils/search-params";

const log = getLogger(["app", "projects", "page"]);

export const metadata: Metadata = {
  title: "Projekty"
};

const VALID_PER_PAGE = new Set([5, 10, 20, 50]);

function parseProjectSearchParams(raw: Record<string, string | Array<string> | undefined>) {
  const { search, page } = parseSearchParams(raw);

  const statusRaw = typeof raw.status === "string" ? raw.status : undefined;
  const statusFilter = statusRaw && isFilterableStatus(statusRaw) ? statusRaw : undefined;
  const status = statusFilter === ProjectStatusFilter.ALL ? undefined : statusFilter;

  const perPageRaw = typeof raw.perPage === "string" ? Number.parseInt(raw.perPage, 10) : 10;
  const perPage = VALID_PER_PAGE.has(perPageRaw) ? perPageRaw : 10;

  return { page, perPage, search, status };
}

async function loadData(searchParams: PageProps<"/app/projects">["searchParams"]) {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const params = await searchParams;
    const { status, search, page, perPage } = parseProjectSearchParams(params);

    const [error, result] = await getCachedProjectList(userId, { page, perPage, search, status });
    if (error) {
      log.error("Failed to load project list", { errorCode: error.code, userId });
      throw error;
    }

    log.info("Successfully loaded projects page data", { userId });
    return { result, search, status, userId };
  });
}

export default async function ProjectsPage({ searchParams }: PageProps<"/app/projects">) {
  const { userId, status, search, result } = await loadData(searchParams);
  const activeTab = status ?? "ALL";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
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
                <BreadcrumbPage>Projekty</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-heading-h1">Projekty</h1>
          <p className="text-lead">Zarządzaj swoimi projektami</p>
        </div>
        <Button asChild startIcon={<PlusIcon />}>
          <Link href="/app/projects/new">Nowy projekt</Link>
        </Button>
      </div>

      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput defaultValue={search} placeholder="Szukaj projektu lub klienta..." />
        <ProjectsTabsNav
          activeTab={activeTab}
          countBadges={{
            ACTIVE: (
              <React.Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount status="ACTIVE" userId={userId} />
              </React.Suspense>
            ),
            ARCHIVED: (
              <React.Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount status="ARCHIVED" userId={userId} />
              </React.Suspense>
            ),
            COMPLETED: (
              <React.Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount status="COMPLETED" userId={userId} />
              </React.Suspense>
            ),
            DRAFT: (
              <React.Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount status="DRAFT" userId={userId} />
              </React.Suspense>
            )
          }}
        />
      </div>
      <ProjectsTable items={result.items} />
      <ProjectsPagination pagination={result.pagination} />
    </div>
  );
}
