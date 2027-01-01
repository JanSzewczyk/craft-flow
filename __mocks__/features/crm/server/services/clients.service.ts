import { fn } from "storybook/test";
import type { ClientListResult } from "~/features/crm/server/db/queries";
import { clientListItemBuilder } from "~/features/crm/test/builders";
import type { SupabaseServiceResult } from "~/lib/supabase/errors";

const defaultResult: ClientListResult = {
  items: [
    clientListItemBuilder.one({ overrides: { name: "Anna Kowalska" }, traits: "registered" }),
    clientListItemBuilder.one({ overrides: { name: "Jan Nowak" }, traits: "noPhone" }),
    clientListItemBuilder.one({ overrides: { name: "Maria Wiśniewska" }, traits: "withProjects" }),
    clientListItemBuilder.one({ overrides: { name: "Piotr Zieliński" } }),
    clientListItemBuilder.one({ overrides: { name: "Katarzyna Wójcik" }, traits: "registered" })
  ],
  pagination: {
    currentPage: 1,
    hasNextPage: true,
    hasPrevPage: false,
    perPage: 10,
    totalCount: 25,
    totalPages: 3
  }
};

export const getClientList = fn(
  async (): Promise<SupabaseServiceResult<ClientListResult>> => [null, defaultResult]
).mockName("getClientList");
