import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { ClientListItem } from "~/features/crm/types/client";

/**
 * Builder for ClientListItem test data.
 *
 * @example
 * const item = clientListItemBuilder.one();
 *
 * @example
 * const item = clientListItemBuilder.one({
 *   overrides: { name: "Jan Kowalski" }
 * });
 *
 * @example
 * const items = clientListItemBuilder.many(3);
 */
export const clientListItemBuilder = build<ClientListItem>({
  fields: {
    clerkUserId: () => null,
    contractorId: () => faker.string.uuid(),
    createdAt: () => faker.date.past(),
    email: () => faker.internet.email(),
    hasProjects: () => false,
    id: () => faker.string.uuid(),
    name: () => faker.person.fullName(),
    phone: () => faker.phone.number()
  },
  traits: {
    noPhone: {
      overrides: { phone: null }
    },
    registered: {
      overrides: { clerkUserId: () => faker.string.alphanumeric(24) }
    },
    withProjects: {
      overrides: { hasProjects: true }
    }
  }
});
