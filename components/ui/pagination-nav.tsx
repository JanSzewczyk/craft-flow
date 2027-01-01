"use client";

import { Button } from "@szum-tech/design-system";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import type { PaginationMeta } from "~/types/pagination";

type PaginationNavProps = {
  pagination: PaginationMeta;
};

export function PaginationNav({ pagination }: PaginationNavProps) {
  const { currentPage: page, totalPages, hasNextPage, hasPrevPage } = pagination;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handlePageChange = React.useCallback(
    (newPage: number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newPage <= 1) {
        params.delete("page");
      } else {
        params.set("page", String(newPage));
      }
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname, searchParams]
  );

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-end gap-2">
      <span className="text-mute">
        Strona {page} z {totalPages}
      </span>
      <Button disabled={!hasPrevPage} onClick={() => handlePageChange(page - 1)} size="icon" variant="outline">
        <ChevronLeftIcon aria-hidden="true" className="size-4" />
        <span className="sr-only">Poprzednia strona</span>
      </Button>
      <Button disabled={!hasNextPage} onClick={() => handlePageChange(page + 1)} size="icon" variant="outline">
        <ChevronRightIcon aria-hidden="true" className="size-4" />
        <span className="sr-only">Następna strona</span>
      </Button>
    </div>
  );
}
