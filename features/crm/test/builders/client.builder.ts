import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { Client } from "~/features/crm/types/client";

/**
 * Builder for Client test data.
 *
 * @example
 * const client = clientBuilder.one();
 *
 * @example
 * const client = clientBuilder.one({ overrides: { name: "Jan Kowalski" } });
 *
 * @example
 * // Client owned by a specific contractor
 * const client = clientBuilder.one({ overrides: { contractorId: profileId } });
 *
 * @example
 * // Client with a linked Clerk account
 * const client = clientBuilder.one({ traits: "registered" });
 *
 * @example
 * // Client without a Clerk account (explicit)
 * const client = clientBuilder.one({ traits: "unregistered" });
 *
 * @example
 * const clients = clientBuilder.many(3);
 */
export const clientBuilder = build<Client>({
  fields: {
    clerkUserId: () => null,
    contractorId: () => faker.string.uuid(),
    createdAt: () => faker.date.past(),
    email: () => faker.internet.email(),
    id: () => faker.string.uuid(),
    name: () => faker.person.fullName(),
    phone: () => faker.phone.number(),
    updatedAt: () => faker.date.recent()
  },
  traits: {
    noPhone: {
      overrides: { phone: null }
    },
    registered: {
      overrides: { clerkUserId: () => faker.string.alphanumeric(24) }
    },
    unregistered: {
      overrides: { clerkUserId: null }
    }
  }
});
