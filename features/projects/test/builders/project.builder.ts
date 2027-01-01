import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import { clientBuilder } from "~/features/crm/test/builders";
import { type Project, ProjectStatus } from "~/features/projects/types/project";

import { projectStepBuilder } from "./project-step.builder";

/**
 * Builder for Project test data.
 *
 * Default: DRAFT status, no steps, random client.
 *
 * @example
 * const project = projectBuilder.one();
 *
 * @example
 * const project = projectBuilder.one({ traits: "activeWithSteps" });
 *
 * @example
 * // Active project with a client that has no phone number
 * const project = projectBuilder.one({
 *   traits: "activeWithSteps",
 *   overrides: { client: clientBuilder.one({ traits: "noPhone" }) }
 * });
 *
 * @example
 * const projects = projectBuilder.many(3, { traits: "activeWithMixedSteps" });
 */
export const projectBuilder = build<Project>({
  fields: {
    client: () => clientBuilder.one(),
    clientId: () => faker.string.uuid(),
    completedAt: () => null,
    contractorId: () => faker.string.uuid(),
    createdAt: () => faker.date.past(),
    description: () => null,
    id: () => faker.string.uuid(),
    lastClientViewAt: () => null,
    name: () => faker.lorem.words(3),
    publicToken: () => faker.string.alphanumeric(16),
    startedAt: () => null,
    status: ProjectStatus.DRAFT,
    steps: () => [],
    updatedAt: () => faker.date.recent()
  },
  postBuild: (project) => ({
    ...project,
    steps: project.steps.map((step, i) => ({ ...step, orderIndex: i }))
  }),
  traits: {
    active: {
      overrides: { startedAt: () => faker.date.past(), status: ProjectStatus.ACTIVE }
    },
    activeAllDone: {
      overrides: {
        startedAt: () => faker.date.past(),
        status: ProjectStatus.ACTIVE,
        steps: () => projectStepBuilder.many(3, { traits: "completed" })
      }
    },
    activeWithMixedSteps: {
      overrides: {
        startedAt: () => faker.date.past(),
        status: ProjectStatus.ACTIVE,
        steps: () => [...projectStepBuilder.many(2, { traits: "completed" }), ...projectStepBuilder.many(2)]
      }
    },
    activeWithSteps: {
      overrides: {
        startedAt: () => faker.date.past(),
        status: ProjectStatus.ACTIVE,
        steps: () => projectStepBuilder.many(3)
      }
    },
    completed: {
      overrides: {
        completedAt: () => faker.date.recent(),
        startedAt: () => faker.date.past(),
        status: ProjectStatus.COMPLETED
      }
    },
    completedWithSteps: {
      overrides: {
        completedAt: () => faker.date.recent(),
        startedAt: () => faker.date.past(),
        status: ProjectStatus.COMPLETED,
        steps: () => projectStepBuilder.many(3, { traits: "completed" })
      }
    },
    draftWithSteps: {
      overrides: {
        status: ProjectStatus.DRAFT,
        steps: () => projectStepBuilder.many(3)
      }
    }
  }
});
