import { getLogger } from "@logtape/logtape";
import { Badge } from "@szum-tech/design-system";
import { getCachedProjectStatusCounts } from "~/features/projects/server/services/projects-list.service";
import type { ProjectStatusFilter } from "~/features/projects/types/project-filter";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "projects", "components"]);

type TabCountProps = {
  userId: string;
  status: ProjectStatusFilter;
};

export async function TabCount({ userId, status }: TabCountProps) {
  return withRequestContext(async () => {
    const [error, counts] = await getCachedProjectStatusCounts(userId);
    if (error) {
      log.error("Failed to load project status counts", { errorCode: error.code, userId });
      return null;
    }

    const count = counts[status];
    if (!count) return null;
    return <Badge variant="outline">{count}</Badge>;
  });
}
