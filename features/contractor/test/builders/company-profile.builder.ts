import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { CompanyProfile } from "~/features/contractor/server/services/company-profile.service";

/**
 * Builder for CompanyProfile test data (read model used in CompanyProfileCards).
 *
 * @example
 * const profile = companyProfileBuilder.one();
 *
 * @example
 * const profile = companyProfileBuilder.one({
 *   overrides: { companyName: "Stolarnia u Jana" }
 * });
 *
 * @example
 * // With a full address including additional info
 * const profile = companyProfileBuilder.one({ traits: "withAddressAndAdditionalInfo" });
 *
 * @example
 * // Without address
 * const profile = companyProfileBuilder.one({ traits: "noAddress" });
 */
export const companyProfileBuilder = build<CompanyProfile>({
  fields: {
    address: () => ({
      additionalInfo: null,
      city: faker.location.city(),
      country: "Polska",
      createdAt: faker.date.past(),
      id: faker.string.uuid(),
      postalCode: faker.location.zipCode("##-###"),
      street: faker.location.streetAddress(),
      updatedAt: faker.date.recent()
    }),
    companyName: () => faker.company.name(),
    email: () => faker.internet.email(),
    industry: () =>
      faker.helpers.arrayElement([
        "stolarstwo",
        "hydraulika",
        "elektryka",
        "remonty",
        "malarstwo",
        "dekarstwo",
        "podlogi",
        "ogrodnictwo",
        "hvac",
        "inna"
      ]),
    nip: () => faker.string.numeric(10),
    phone: () => faker.phone.number({ style: "international" }),
    regon: () => faker.string.numeric(9)
  },
  traits: {
    noAddress: {
      overrides: {
        address: null
      }
    },
    noOptionalFields: {
      overrides: {
        nip: null,
        phone: null,
        regon: null
      }
    },
    withAddressAndAdditionalInfo: {
      overrides: {
        address: {
          additionalInfo: () => faker.lorem.sentence(),
          city: () => faker.location.city(),
          country: "Polska",
          createdAt: () => faker.date.past(),
          id: () => faker.string.uuid(),
          postalCode: () => faker.location.zipCode("##-###"),
          street: () => faker.location.streetAddress(),
          updatedAt: () => faker.date.recent()
        }
      }
    }
  }
});
