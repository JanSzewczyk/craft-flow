import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import { type ClientProjectListItem, ProjectStatus } from "~/features/projects/types/project";

/**
 * Builder for ClientProjectListItem test data.
 *
 * @example
 * const item = clientProjectListItemBuilder.one();
 *
 * @example
 * const item = clientProjectListItemBuilder.one({
 *   overrides: { name: "Remont łazienki" }
 * });
 *
 * @example
 * const item = clientProjectListItemBuilder.one({ traits: "active" });
 *
 * @example
 * const items = clientProjectListItemBuilder.many(3);
 */
export const clientProjectListItemBuilder = build<ClientProjectListItem>({
  fields: {
    completedAt: () => null,
    completedSteps: 0,
    contractorCompanyName: () => faker.company.name(),
    createdAt: () => faker.date.past(),
    id: () => faker.string.uuid(),
    name: () => faker.lorem.words(3),
    startedAt: () => null,
    status: ProjectStatus.DRAFT,
    totalSteps: 0,
    updatedAt: () => faker.date.recent()
  },
  traits: {
    active: {
      overrides: {
        completedSteps: () => faker.number.int({ max: 2, min: 1 }),
        startedAt: () => faker.date.past(),
        status: ProjectStatus.ACTIVE,
        totalSteps: () => faker.number.int({ max: 8, min: 3 })
      }
    },
    archived: {
      overrides: {
        completedAt: () => faker.date.past(),
        startedAt: () => faker.date.past(),
        status: ProjectStatus.ARCHIVED
      }
    },
    completed: {
      overrides: {
        completedAt: () => faker.date.recent(),
        completedSteps: 8,
        startedAt: () => faker.date.past(),
        status: ProjectStatus.COMPLETED,
        totalSteps: 8
      }
    }
  }
});
