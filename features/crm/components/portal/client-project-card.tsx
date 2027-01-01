import { Button, Card, CardContent, Separator } from "@szum-tech/design-system";
import { BuildingIcon, CalendarIcon } from "lucide-react";
import Link from "next/link";
import { ProjectProgressBar, ProjectStatusBadge } from "~/features/projects/components";
import { type ClientProjectListItem, ProjectStatus } from "~/features/projects/types/project";
import { formatDate } from "~/utils/date";

type ClientProjectCardProps = {
  project: ClientProjectListItem;
};

const STATUS_ACCENT: Record<string, string> = {
  [ProjectStatus.ACTIVE]: "border-l-primary",
  [ProjectStatus.COMPLETED]: "border-l-success",
  [ProjectStatus.ARCHIVED]: "border-l-border",
  [ProjectStatus.DELETED]: "border-l-error"
};

export function ClientProjectCard({ project }: ClientProjectCardProps) {
  const accentClass = STATUS_ACCENT[project.status] ?? "border-l-border";

  const dateInfo = project.completedAt
    ? { date: project.completedAt, label: "Zakończono" }
    : project.startedAt
      ? { date: project.startedAt, label: "Rozpoczęto" }
      : null;

  return (
    <Card className={`border-l-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${accentClass}`}>
      <CardContent className="flex h-full flex-col gap-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-heading-h4 leading-snug">{project.name}</h3>
          <div className="shrink-0">
            <ProjectStatusBadge status={project.status} />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <BuildingIcon aria-hidden="true" className="text-muted-foreground size-3.5 shrink-0" />
          <span className="text-body-sm truncate">{project.contractorCompanyName}</span>
        </div>

        <Separator />

        <ProjectProgressBar completedSteps={project.completedSteps} totalSteps={project.totalSteps} />

        {dateInfo ? (
          <div className="flex items-center gap-1.5">
            <CalendarIcon aria-hidden="true" className="text-muted-foreground size-3.5 shrink-0" />
            <span className="text-body-xs text-muted-foreground">
              {dateInfo.label}: <time dateTime={dateInfo.date.toISOString()}>{formatDate(dateInfo.date)}</time>
            </span>
          </div>
        ) : null}

        <Button asChild className="mt-auto" size="sm" variant="outline">
          <Link href={`/client/projects/${project.id}`}>Szczegóły</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
