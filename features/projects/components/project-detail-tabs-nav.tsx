"use client";

import { Tabs, TabsList, TabsTrigger } from "@szum-tech/design-system";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type * as React from "react";

type ProjectDetailTabsNavProps = {
  projectId: string;
  children: React.ReactNode;
};

export function ProjectDetailTabsNav({ projectId, children }: ProjectDetailTabsNavProps) {
  const pathname = usePathname();
  const timelinePath = `/app/projects/${projectId}`;
  const filesPath = `/app/projects/${projectId}/files`;

  return (
    <Tabs value={pathname}>
      <TabsList variant="line">
        <TabsTrigger asChild value={timelinePath}>
          <Link className="px-6 py-3 text-sm font-medium transition-colors" href={timelinePath}>
            Oś czasu
          </Link>
        </TabsTrigger>
        <TabsTrigger asChild value={filesPath}>
          <Link className="px-6 py-3 text-sm font-medium transition-colors" href={filesPath}>
            Wszystkie pliki
          </Link>
        </TabsTrigger>
      </TabsList>

      {children}
    </Tabs>
  );
}
