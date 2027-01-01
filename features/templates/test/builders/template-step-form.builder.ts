import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { TemplateStepFormData } from "~/features/templates/schemas/template-schema";

/**
 * Builder for TemplateStepFormData test data.
 *
 * @example
 * const step = templateStepFormBuilder.one();
 *
 * @example
 * const step = templateStepFormBuilder.one({
 *   overrides: { title: "Custom Step" }
 * });
 */
export const templateStepFormBuilder = build<TemplateStepFormData>({
  fields: {
    description: () => faker.lorem.sentence(),
    title: () => faker.lorem.words(3)
  }
});
