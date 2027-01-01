import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { TemplateListItem } from "~/features/templates/server/db/queries";

/**
 * Builder for TemplateListItem test data.
 *
 * @example
 * const item = templateListItemBuilder.one();
 *
 * @example
 * const item = templateListItemBuilder.one({
 *   overrides: { name: "Produkcja Stołu", stepsCount: 5 }
 * });
 *
 * @example
 * const items = templateListItemBuilder.many(3);
 */
export const templateListItemBuilder = build<TemplateListItem>({
  fields: {
    createdAt: () => faker.date.past(),
    description: () => faker.lorem.sentence(),
    id: () => faker.string.uuid(),
    name: () => faker.lorem.sentence({ max: 5, min: 3 }),
    previewSteps: () => [
      faker.lorem.sentence({ max: 5, min: 3 }),
      faker.lorem.sentence({ max: 5, min: 3 }),
      faker.lorem.sentence({ max: 5, min: 3 })
    ],
    stepsCount: () => faker.number.int({ max: 8, min: 4 }),
    updatedAt: () => faker.date.recent()
  },
  traits: {
    manySteps: {
      overrides: {
        previewSteps: () => [
          faker.lorem.sentence({ max: 5, min: 3 }),
          faker.lorem.sentence({ max: 5, min: 3 }),
          faker.lorem.sentence({ max: 5, min: 3 })
        ],
        stepsCount: 6
      }
    },
    noDescription: {
      overrides: {
        description: null
      }
    },
    singleStep: {
      overrides: {
        previewSteps: () => [faker.lorem.words(2)],
        stepsCount: 1
      }
    }
  }
});
