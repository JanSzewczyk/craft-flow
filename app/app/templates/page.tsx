import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Progress
} from "@szum-tech/design-system";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PaginationNav } from "~/components/ui/pagination-nav";
import { SearchInput } from "~/components/ui/search-input";
import { CreateTemplateButton } from "~/features/templates/components/create-template-button";
import { CreateTemplateCard } from "~/features/templates/components/create-template-card";
import { TemplateCard } from "~/features/templates/components/template-card";
import { TemplatesEmptyState } from "~/features/templates/components/templates-empty-state";
import { deleteTemplateAction } from "~/features/templates/server/actions/delete-template.action";
import { duplicateTemplateAction } from "~/features/templates/server/actions/duplicate-template.action";
import { getTemplateLimits, getTemplateList } from "~/features/templates/server/services/templates.service";
import { withRequestContext } from "~/lib/request-context";
import { parseSearchParams } from "~/utils/search-params";

const log = getLogger(["app", "templates", "page"]);

export const metadata: Metadata = {
  title: "Moje Szablony"
};

async function loadData(searchParams: PageProps<"/app/templates">["searchParams"]) {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const params = await searchParams;
    const { search, page } = parseSearchParams(params);

    const [listError, listResult] = await getTemplateList({
      contractorId: userId,
      options: { page, perPage: 12, search }
    });
    if (listError) {
      log.error("Failed to load template list", { errorCode: listError.code, userId });
      throw listError;
    }

    const [limitsError, limits] = await getTemplateLimits({ contractorId: userId });
    if (limitsError) {
      log.error("Failed to load template limits", { errorCode: limitsError.code, userId });
      throw limitsError;
    }

    log.info("Successfully loaded templates page data", { userId });
    return { limits, listResult, search };
  });
}

export default async function TemplatesPage({ searchParams }: PageProps<"/app/templates">) {
  const { search, listResult, limits } = await loadData(searchParams);

  const { items } = listResult;
  const isAtLimit = limits.max !== null && limits.used >= limits.max;

  return (
    <div className="space-y-6">
      {/* Page header */}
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
                <BreadcrumbPage>Moje Szablony</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-heading-h1">Moje Szablony</h1>
          <p className="text-lead text-muted-foreground">
            Zarządzaj powtarzalnymi procesami swoich projektów rzemieślniczych
          </p>
        </div>

        <div className="flex shrink-0 sm:gap-3">
          <div className="space-y-2">
            <Badge className="hidden sm:flex" variant="outline">
              <span className="text-muted-foreground font-bold uppercase">Wykorzystanie:</span>{" "}
              <span className="text-primary">
                {limits.used} z {limits.max} szablonów
              </span>
            </Badge>
            <Progress value={limits.max !== null ? (limits.used / limits.max) * 100 : 0} />
          </div>

          <CreateTemplateButton limits={limits} />
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <SearchInput defaultValue={search} placeholder="Szukaj szablonu..." />
      </div>

      {/* Content */}
      {items.length === 0 ? (
        <TemplatesEmptyState />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <TemplateCard
                isLastTemplate={items.length === 1}
                item={item}
                key={item.id}
                onDeleteAction={deleteTemplateAction}
                onDuplicateAction={duplicateTemplateAction}
              />
            ))}

            {!isAtLimit ? <CreateTemplateCard /> : null}
          </div>

          <PaginationNav pagination={listResult.pagination} />
        </div>
      )}
    </div>
  );
}
