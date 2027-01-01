import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { ClientContractorListItem } from "~/features/projects/types/contractor";

/**
 * Builder for ClientContractorListItem test data.
 *
 * @example
 * const item = clientContractorListItemBuilder.one();
 *
 * @example
 * const item = clientContractorListItemBuilder.one({ traits: "withAddress" });
 *
 * @example
 * const items = clientContractorListItemBuilder.many(3);
 */
export const clientContractorListItemBuilder = build<ClientContractorListItem>({
  fields: {
    activeProjectCount: () => faker.number.int({ max: 5, min: 0 }),
    address: () => null,
    brandColor: () => null,
    companyName: () => faker.company.name(),
    email: () => faker.internet.email(),
    id: () => faker.string.uuid(),
    industry: () => faker.commerce.department(),
    logoUrl: () => null,
    phone: () => null,
    projectCount: () => faker.number.int({ max: 20, min: 0 })
  },
  traits: {
    noAddress: {
      overrides: { address: () => null }
    },
    withAddress: {
      overrides: {
        address: () => ({
          additionalInfo: null,
          city: faker.location.city(),
          country: faker.location.country(),
          postalCode: faker.location.zipCode(),
          street: faker.location.streetAddress()
        })
      }
    },
    withBranding: {
      overrides: {
        brandColor: () => faker.color.rgb({ format: "hex" }),
        logoUrl: () => faker.image.url()
      }
    },
    withLogo: {
      overrides: { logoUrl: () => faker.image.url() }
    },
    withPhone: {
      overrides: { phone: () => faker.phone.number() }
    }
  }
});
