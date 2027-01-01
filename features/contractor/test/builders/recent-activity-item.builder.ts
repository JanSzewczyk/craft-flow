import { faker } from "@faker-js/faker";
import { build, oneOf, sequence } from "mimicry-js";
import type { RecentActivityItem } from "~/features/contractor/server/db/dashboard";

/**
 * Builder for RecentActivityItem test data.
 *
 * @example
 * const item = recentActivityItemBuilder.one();
 *
 * @example
 * const items = recentActivityItemBuilder.many(5);
 *
 * @example
 * const item = recentActivityItemBuilder.one({ traits: "active" });
 *
 * @example
 * const item = recentActivityItemBuilder.one({ overrides: { clientName: "Jan Kowalski" } });
 */
export const recentActivityItemBuilder = build<RecentActivityItem>({
  fields: {
    clientEmail: () => faker.internet.email(),
    clientName: () => faker.person.fullName(),
    lastClientViewAt: () => faker.date.recent({ days: 7 }),
    projectId: sequence((n) => `project-${n}`),
    projectName: () => `Remont ${faker.location.street()} ${faker.number.int({ max: 50, min: 1 })}`,
    projectStatus: oneOf("DRAFT", "ACTIVE", "COMPLETED", "ARCHIVED"),
    updatedAt: () => faker.date.recent({ days: 30 })
  },
  traits: {
    active: { overrides: { projectStatus: "ACTIVE" } },
    archived: { overrides: { projectStatus: "ARCHIVED" } },
    completed: { overrides: { projectStatus: "COMPLETED" } },
    draft: { overrides: { projectStatus: "DRAFT" } },
    noClientView: { overrides: { lastClientViewAt: null } }
  }
});
