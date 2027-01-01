import { faker } from "@faker-js/faker";
import { build } from "mimicry-js";
import { ProjectStatus, type PublicProjectView } from "~/features/projects/types/project";

function buildStep(overrides: Partial<PublicProjectView["steps"][0]> = {}): PublicProjectView["steps"][0] {
  return {
    completedAt: null,
    createdAt: faker.date.past(),
    description: null,
    id: faker.string.uuid(),
    isCompleted: false,
    orderIndex: 0,
    title: faker.lorem.words(3),
    ...overrides
  };
}

function buildCompletedStep(orderIndex: number): PublicProjectView["steps"][0] {
  return buildStep({ completedAt: faker.date.past(), isCompleted: true, orderIndex });
}

function buildPendingStep(orderIndex: number): PublicProjectView["steps"][0] {
  return buildStep({ orderIndex });
}

export const publicProjectViewBuilder = build<PublicProjectView>({
  fields: {
    client: () => ({
      email: faker.internet.email(),
      id: faker.string.uuid(),
      name: faker.person.fullName()
    }),
    clientName: () => faker.person.fullName(),
    contractor: () => ({
      brandColor: null,
      companyName: faker.company.name(),
      logoUrl: null
    }),
    id: () => faker.string.uuid(),
    name: () => faker.lorem.words(3),
    status: ProjectStatus.ACTIVE,
    steps: () => []
  },
  traits: {
    active: {
      overrides: { status: ProjectStatus.ACTIVE }
    },
    activeWithMixedSteps: {
      overrides: {
        status: ProjectStatus.ACTIVE,
        steps: () => [buildCompletedStep(0), buildCompletedStep(1), buildPendingStep(2), buildPendingStep(3)]
      }
    },
    completed: {
      overrides: { status: ProjectStatus.COMPLETED }
    },
    completedWithSteps: {
      overrides: {
        status: ProjectStatus.COMPLETED,
        steps: () => [buildCompletedStep(0), buildCompletedStep(1), buildCompletedStep(2)]
      }
    }
  }
});
