"use client";

import { Tabs, TabsList, TabsTrigger } from "@szum-tech/design-system";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { ProjectStatusFilter } from "~/features/projects/types/project-filter";

export const PROJECT_STATUS_FILTER_TABS: Array<{ value: ProjectStatusFilter; label: string }> = [
  { label: "Wszystkie", value: ProjectStatusFilter.ALL },
  { label: "Szkice", value: ProjectStatusFilter.DRAFT },
  { label: "Aktywne", value: ProjectStatusFilter.ACTIVE },
  { label: "Zakończone", value: ProjectStatusFilter.COMPLETED },
  { label: "Archiwum", value: ProjectStatusFilter.ARCHIVED }
];

type ProjectsTabsNavProps = {
  activeTab: ProjectStatusFilter;
  countBadges: Partial<Record<ProjectStatusFilter, React.ReactNode>>;
};

export function ProjectsTabsNav({ activeTab, countBadges }: ProjectsTabsNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleTabChange = React.useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === ProjectStatusFilter.ALL) {
        params.delete("status");
      } else {
        params.set("status", value);
      }
      params.delete("page");
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname, searchParams]
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <Tabs onValueChange={handleTabChange} value={activeTab}>
        <TabsList>
          {PROJECT_STATUS_FILTER_TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              {countBadges[value]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
