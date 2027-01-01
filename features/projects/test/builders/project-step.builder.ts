import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { ProjectStep } from "~/features/projects/types/project";

export const projectStepBuilder = build<ProjectStep>({
  fields: {
    completedAt: () => null,
    createdAt: () => faker.date.past(),
    description: () => null,
    id: () => faker.string.uuid(),
    isCompleted: () => false,
    orderIndex: () => faker.number.int({ max: 10, min: 0 }),
    projectId: () => faker.string.uuid(),
    title: () => faker.lorem.words(3),
    updatedAt: () => faker.date.recent()
  },
  traits: {
    completed: { overrides: { completedAt: () => faker.date.recent(), isCompleted: true } }
  }
});
