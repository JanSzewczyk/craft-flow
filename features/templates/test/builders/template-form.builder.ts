import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { TemplateFormData } from "~/features/templates/schemas/template-schema";

import { templateStepFormBuilder } from "./template-step-form.builder";

/**
 * Builder for TemplateFormData test data.
 *
 * @example
 * const data = templateFormBuilder.one();
 *
 * @example
 * const data = templateFormBuilder.one({
 *   overrides: { name: "My Template" }
 * });
 */
export const templateFormBuilder = build<TemplateFormData>({
  fields: {
    description: () => faker.lorem.sentence(),
    name: () => faker.lorem.words(2),
    steps: () => templateStepFormBuilder.many(3)
  }
});
