import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { Template, TemplateStep } from "~/features/templates/server/db/schema";

/**
 * Builder for Template test data.
 *
 * @example
 * const template = templateBuilder.one();
 *
 * @example
 * const template = templateBuilder.one({ overrides: { name: "My Template" } });
 *
 * @example
 * const templates = templateBuilder.many(3);
 */
export const templateBuilder = build<Template>({
  fields: {
    contractorId: () => faker.string.uuid(),
    createdAt: () => faker.date.past(),
    description: () => faker.lorem.sentence(),
    id: () => faker.string.uuid(),
    name: () => faker.lorem.words(3),
    steps: (): Array<TemplateStep> => [
      { description: faker.lorem.sentence(), orderIndex: 0, title: faker.lorem.words(3) },
      { description: null, orderIndex: 1, title: faker.lorem.words(3) }
    ],
    updatedAt: () => faker.date.recent()
  },
  traits: {
    noDescription: {
      overrides: { description: null }
    },
    noSteps: {
      overrides: { steps: [] }
    }
  }
});
