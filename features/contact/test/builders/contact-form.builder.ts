import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { ContactFormData } from "~/features/contact/schemas/contact-schema";

export const contactFormBuilder = build<ContactFormData>({
  fields: {
    email: () => faker.internet.email(),
    message: () => faker.lorem.sentence(5),
    name: () => faker.person.fullName(),
    subject: () => "demo" as const
  },
  traits: {
    withOtherSubject: {
      overrides: { subject: "other" as const }
    },
    withPricingSubject: {
      overrides: { subject: "pricing" as const }
    },
    withSupportSubject: {
      overrides: { subject: "support" as const }
    }
  }
});
