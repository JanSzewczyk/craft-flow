import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { CompanyDetailsFormData } from "~/features/contractor/schemas/company-details-schema";

/**
 * Builder for CompanyDetailsFormData test data.
 *
 * @example
 * const data = companyDetailsFormBuilder.one();
 *
 * @example
 * const data = companyDetailsFormBuilder.one({
 *   overrides: { companyName: "Acme Corp" }
 * });
 *
 * @example
 * // With a full address
 * const data = companyDetailsFormBuilder.one({ traits: "withAddress" });
 *
 * @example
 * // With NIP and REGON filled
 * const data = companyDetailsFormBuilder.one({ traits: ["withNip", "withRegon"] });
 */
export const companyDetailsFormBuilder = build<CompanyDetailsFormData>({
  fields: {
    address: null,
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
    nip: null,
    phone: () => faker.phone.number({ style: "international" }),
    regon: null
  },
  traits: {
    withAddress: {
      overrides: {
        address: {
          additionalInfo: null,
          city: () => faker.location.city(),
          country: "Polska",
          postalCode: () => faker.location.zipCode("##-###"),
          street: () => faker.location.streetAddress()
        }
      }
    },
    withNip: {
      overrides: { nip: () => faker.string.numeric(10) }
    },
    withRegon: {
      overrides: { regon: () => faker.string.numeric(9) }
    }
  }
});
