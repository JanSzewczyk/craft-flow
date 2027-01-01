import { Badge, type BadgeVariant } from "@szum-tech/design-system";

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Aktywny",
  ARCHIVED: "Zarchiwizowany",
  COMPLETED: "Zakończony",
  DRAFT: "Szkic"
};

const STATUS_VARIANTS: Record<string, BadgeVariant> = {
  ACTIVE: "primary",
  ARCHIVED: "secondary",
  COMPLETED: "success",
  DRAFT: "outline"
};

type ProjectStatusBadgeProps = {
  status: string;
};

export function ProjectStatusBadge({ status }: ProjectStatusBadgeProps) {
  return <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>{STATUS_LABELS[status] ?? status}</Badge>;
}
