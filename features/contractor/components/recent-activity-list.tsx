import {
  Avatar,
  AvatarFallback,
  Badge,
  type BadgeVariant,
  Button,
  Card,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle
} from "@szum-tech/design-system";
import Link from "next/link";
import * as React from "react";
import type { RecentActivityItem } from "~/features/contractor/server/db/dashboard";
import { formatRelativeTime } from "~/utils/date";
import { getInitials } from "~/utils/users";

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Aktywny",
  ARCHIVED: "Zarchiwizowany",
  COMPLETED: "Zakończony",
  DELETED: "Usunięty",
  DRAFT: "Szkic"
};

const STATUS_VARIANTS: Record<string, BadgeVariant> = {
  ACTIVE: "primary",
  ARCHIVED: "secondary",
  COMPLETED: "success",
  DELETED: "error",
  DRAFT: "outline"
};

type RecentActivityListProps = {
  items: Array<RecentActivityItem>;
};

export function RecentActivityList({ items }: RecentActivityListProps) {
  return (
    <section className="space-y-4">
      <div className="relative flex items-center justify-between">
        <h2 className="text-heading-h3">Ostatnia aktywność</h2>
        <Button asChild className="absolute top-0 right-0" variant="link">
          <Link className="text-primary text-sm font-semibold hover:underline" href="/app/projects">
            Zobacz wszystko
          </Link>
        </Button>
      </div>

      <Card>
        {items.length === 0 ? (
          <p className="text-mute py-8 text-center">Brak aktywności do wyświetlenia</p>
        ) : (
          <ItemGroup>
            {items.map((item, index) => (
              <React.Fragment key={item.projectId}>
                <Item asChild key={item.projectId}>
                  <Link href={`/app/projects/${item.projectId}`}>
                    <ItemMedia>
                      <Avatar className="size-10">
                        <AvatarFallback>{getInitials(item.clientName)}</AvatarFallback>
                      </Avatar>
                    </ItemMedia>
                    <ItemContent>
                      <ItemHeader>
                        <ItemTitle>{item.clientName}</ItemTitle>
                      </ItemHeader>
                      <ItemDescription>
                        Projekt: <span className="text-foreground font-medium">{item.projectName}</span>
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions className="flex-col items-end">
                      <p className="font-code text-mute">{formatRelativeTime(item.updatedAt)}</p>
                      <Badge variant={STATUS_VARIANTS[item.projectStatus] ?? "outline"}>
                        {STATUS_LABELS[item.projectStatus] ?? item.projectStatus}
                      </Badge>
                    </ItemActions>
                  </Link>
                </Item>
                {index < items.length - 1 ? <ItemSeparator key={`sep-${item.projectId}`} /> : null}
              </React.Fragment>
            ))}
          </ItemGroup>
        )}
      </Card>
    </section>
  );
}
