import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { ClientFormData } from "~/features/crm/schemas/client-schema";

/**
 * Builder for ClientFormData test data.
 *
 * @example
 * const data = clientFormBuilder.one();
 *
 * @example
 * const data = clientFormBuilder.one({
 *   overrides: { name: "Jan Kowalski" }
 * });
 */
export const clientFormBuilder = build<ClientFormData>({
  fields: {
    email: () => faker.internet.email(),
    name: () => faker.person.fullName(),
    phone: () => faker.phone.number()
  },
  traits: {
    empty: {
      overrides: { email: "", name: "", phone: null }
    },
    noPhone: {
      overrides: { phone: null }
    }
  }
});
