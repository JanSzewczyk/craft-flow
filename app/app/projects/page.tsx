import { Suspense } from "react";

import { PlusIcon } from "lucide-react";
import { type Metadata } from "next";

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
import Link from "next/link";
import { redirect } from "next/navigation";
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

function parseProjectSearchParams(raw: Record<string, string | string[] | undefined>) {
  const { search, page } = parseSearchParams(raw);

  const statusRaw = typeof raw.status === "string" ? raw.status : undefined;
  const statusFilter = statusRaw && isFilterableStatus(statusRaw) ? statusRaw : undefined;
  const status = statusFilter === ProjectStatusFilter.ALL ? undefined : statusFilter;

  const perPageRaw = typeof raw.perPage === "string" ? Number.parseInt(raw.perPage, 10) : 10;
  const perPage = VALID_PER_PAGE.has(perPageRaw) ? perPageRaw : 10;

  return { status, search, page, perPage };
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

    const [error, result] = await getCachedProjectList(userId, { status, search, page, perPage });
    if (error) {
      log.error("Failed to load project list", { userId, errorCode: error.code });
      throw error;
    }

    log.info("Successfully loaded projects page data", { userId });
    return { userId, status, search, result };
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
            DRAFT: (
              <Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount userId={userId} status="DRAFT" />
              </Suspense>
            ),
            ACTIVE: (
              <Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount userId={userId} status="ACTIVE" />
              </Suspense>
            ),
            COMPLETED: (
              <Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount userId={userId} status="COMPLETED" />
              </Suspense>
            ),
            ARCHIVED: (
              <Suspense fallback={<Skeleton className="size-5.5 rounded" />}>
                <TabCount userId={userId} status="ARCHIVED" />
              </Suspense>
            )
          }}
        />
      </div>
      <ProjectsTable items={result.items} />
      <ProjectsPagination pagination={result.pagination} />
    </div>
  );
}
