"use client";

import { Button, Select, SelectContent, SelectItem } from "@szum-tech/design-system";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import type { PaginationMeta } from "~/types/pagination";

const PER_PAGE_OPTIONS = [5, 10, 20, 50] as const;

type ProjectsPaginationProps = {
  pagination: PaginationMeta;
};

export function ProjectsPagination({ pagination }: ProjectsPaginationProps) {
  const { currentPage: page, perPage, totalPages, hasNextPage, hasPrevPage } = pagination;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParams = React.useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname, searchParams]
  );

  const handlePageChange = React.useCallback(
    (newPage: number) => {
      updateParams({ page: newPage <= 1 ? undefined : String(newPage) });
    },
    [updateParams]
  );

  const handlePerPageChange = React.useCallback(
    (value: string) => {
      updateParams({ page: undefined, perPage: value === "10" ? undefined : value });
    },
    [updateParams]
  );

  return (
    <div className="flex items-center justify-between">
      <div className="text-mute flex items-center gap-2">
        <span>Wierszy na stronę:</span>
        <Select onValueChange={handlePerPageChange} value={String(perPage)}>
          <SelectContent>
            {PER_PAGE_OPTIONS.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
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
    </div>
  );
}
