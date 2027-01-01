import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import { type ProjectListItem, ProjectStatus } from "~/features/projects/types/project";

export const projectListItemBuilder = build<ProjectListItem>({
  fields: {
    clientName: () => faker.person.fullName(),
    completedAt: () => null,
    completedSteps: 0,
    createdAt: () => faker.date.past(),
    id: () => faker.string.uuid(),
    lastClientViewAt: () => null,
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
