import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { EmailFormData } from "~/features/contractor/schemas/email-schema";

/**
 * Builder for EmailFormData test data.
 *
 * @example
 * const data = emailFormBuilder.one();
 *
 * @example
 * const data = emailFormBuilder.one({
 *   overrides: { emailSubject: "Welcome!" }
 * });
 */
export const emailFormBuilder = build<EmailFormData>({
  fields: {
    emailBody: () => faker.lorem.paragraph(), // min 10 chars required by schema
    emailSubject: () => faker.lorem.sentence()
  },
  traits: {
    empty: { overrides: { emailBody: "", emailSubject: "" } }
  }
});
