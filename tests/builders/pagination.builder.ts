import { build } from "mimicry-js";

import type { PaginationMeta } from "~/types/pagination";

/**
 * Builder for PaginationMeta test data.
 *
 * @example
 * const pagination = paginationMetaBuilder.one();
 *
 * @example
 * const pagination = paginationMetaBuilder.one({ traits: "firstPage" });
 *
 * @example
 * const pagination = paginationMetaBuilder.one({ traits: "singlePage" });
 */
export const paginationMetaBuilder = build<PaginationMeta>({
  fields: {
    currentPage: 2,
    hasNextPage: true,
    hasPrevPage: true,
    perPage: 10,
    totalCount: 50,
    totalPages: 5
  },
  traits: {
    firstPage: {
      overrides: {
        currentPage: 1,
        hasNextPage: true,
        hasPrevPage: false
      }
    },
    lastPage: {
      overrides: {
        currentPage: 5,
        hasNextPage: false,
        hasPrevPage: true
      }
    },
    middlePage: {
      overrides: {
        currentPage: 3,
        hasNextPage: true,
        hasPrevPage: true
      }
    },
    singlePage: {
      overrides: {
        currentPage: 1,
        hasNextPage: false,
        hasPrevPage: false,
        perPage: 10,
        totalCount: 5,
        totalPages: 1
      }
    }
  }
});
