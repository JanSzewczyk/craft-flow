import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import { type ClientProjectDetail, ProjectStatus } from "~/features/projects/types/project";

import { clientProjectStepBuilder } from "./client-project-step.builder";

/**
 * Builder for ClientProjectDetail test data.
 *
 * @example
 * const detail = clientProjectDetailBuilder.one();
 *
 * @example
 * const detail = clientProjectDetailBuilder.one({ traits: "withSteps" });
 *
 * @example
 * const detail = clientProjectDetailBuilder.one({ traits: "withCompletedSteps" });
 */
export const clientProjectDetailBuilder = build<ClientProjectDetail>({
  fields: {
    completedAt: () => null,
    completedSteps: () => 0,
    contractorCompanyName: () => faker.company.name(),
    contractorEmail: () => faker.internet.email(),
    contractorLogoUrl: () => null,
    contractorPhone: () => null,
    createdAt: () => faker.date.past(),
    description: () => null,
    id: () => faker.string.uuid(),
    name: () => faker.lorem.words(3),
    startedAt: () => null,
    status: ProjectStatus.DRAFT,
    steps: () => [],
    totalSteps: () => 0,
    updatedAt: () => faker.date.recent()
  },
  traits: {
    withCompletedSteps: {
      overrides: {
        completedAt: () => faker.date.recent(),
        completedSteps: () => 3,
        startedAt: () => faker.date.past(),
        status: ProjectStatus.COMPLETED,
        steps: () => clientProjectStepBuilder.many(3, { traits: "completed" }),
        totalSteps: () => 3
      }
    },
    withContactInfo: {
      overrides: {
        contractorLogoUrl: () => faker.image.url(),
        contractorPhone: () => faker.phone.number()
      }
    },
    withSteps: {
      overrides: {
        completedSteps: () => 0,
        startedAt: () => faker.date.past(),
        status: ProjectStatus.ACTIVE,
        steps: () => clientProjectStepBuilder.many(3),
        totalSteps: () => 3
      }
    }
  }
});
