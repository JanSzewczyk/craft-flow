import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import type { ClientProjectStep } from "~/features/projects/types/project";

/**
 * Builder for ClientProjectStep test data.
 *
 * @example
 * const step = clientProjectStepBuilder.one();
 *
 * @example
 * const step = clientProjectStepBuilder.one({ traits: "completed" });
 *
 * @example
 * const steps = clientProjectStepBuilder.many(3);
 */
export const clientProjectStepBuilder = build<ClientProjectStep>({
  fields: {
    completedAt: () => null,
    description: () => null,
    id: () => faker.string.uuid(),
    isCompleted: () => false,
    orderIndex: () => 0,
    title: () => faker.lorem.words(3)
  },
  traits: {
    completed: {
      overrides: {
        completedAt: () => faker.date.recent(),
        isCompleted: () => true
      }
    },
    pending: {
      overrides: {
        completedAt: () => null,
        isCompleted: () => false
      }
    },
    withDescription: {
      overrides: {
        description: () => faker.lorem.sentence()
      }
    }
  }
});
