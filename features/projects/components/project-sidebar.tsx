"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast
} from "@szum-tech/design-system";

import {
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  EyeIcon,
  LinkIcon,
  Loader2Icon,
  MailIcon,
  MoreHorizontalIcon,
  PhoneIcon,
  PlayIcon,
  RefreshCwIcon,
  Trash2Icon
} from "lucide-react";
import * as React from "react";
import type { Project } from "~/features/projects/server/db/schema";
import { ProjectStatus } from "~/features/projects/types/project";
import { type ActionResponse, isActionSuccess, type RedirectAction } from "~/lib/action-types";
import { formatRelativeTime } from "~/utils/date";
import { getInitials } from "~/utils/users";

import { ProjectProgressBar } from "./project-progress-bar";
import { ProjectStatusBadge } from "./project-status-badge";

export type ProjectSidebarProps = {
  project: Project;
  atLimit?: boolean;
  onUpdateStatusAction(projectId: string, newStatus: ProjectStatus): ActionResponse<void>;
  onDeleteAction(projectId: string): RedirectAction;
};

function formatDate(date: Date | null): string {
  if (!date) return "Nigdy";
  return formatRelativeTime(date);
}

export function ProjectSidebar({
  project,
  atLimit = false,
  onUpdateStatusAction,
  onDeleteAction
}: ProjectSidebarProps) {
  const [isPending, startTransition] = React.useTransition();
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const { client, steps } = project;
  const completedSteps = steps.filter((s) => s.isCompleted).length;

  const status = project.status;
  const isDraft = status === ProjectStatus.DRAFT;
  const isActive = status === ProjectStatus.ACTIVE;
  const isCompleted = status === ProjectStatus.COMPLETED;
  const showActions = isDraft || isActive || isCompleted;

  function handleCopyLink() {
    const url = `${window.location.origin}/status/${project.publicToken}`;
    void navigator.clipboard.writeText(url).then(() => {
      toast.success("Link skopiowany do schowka");
    });
  }

  function handleActivate() {
    startTransition(async () => {
      const result = await onUpdateStatusAction(project.id, ProjectStatus.ACTIVE);
      if (isActionSuccess(result)) {
        toast.success(result.message ?? "Projekt został aktywowany");
      } else {
        toast.error("Nie udało się aktywować projektu", { description: result.error });
      }
    });
  }

  function handleComplete() {
    startTransition(async () => {
      const result = await onUpdateStatusAction(project.id, ProjectStatus.COMPLETED);
      if (isActionSuccess(result)) {
        toast.success(result.message ?? "Projekt został zakończony");
      } else {
        toast.error("Nie udało się zakończyć projektu", { description: result.error });
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await onDeleteAction(project.id);
      if (!result.success) {
        toast.error("Nie udało się usunąć projektu", { description: result.error });
      }
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Klient</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <Avatar className="size-10 shrink-0">
              <AvatarFallback>{getInitials(client.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate font-medium">{client.name}</p>
              <a
                className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 truncate text-sm transition-colors"
                href={`mailto:${client.email}`}
              >
                <MailIcon className="size-3.5 shrink-0" />
                {client.email}
              </a>
              {client.phone ? (
                <a
                  className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm transition-colors"
                  href={`tel:${client.phone}`}
                >
                  <PhoneIcon className="size-3.5 shrink-0" />
                  {client.phone}
                </a>
              ) : null}
            </div>
          </div>

          <Separator />

          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <EyeIcon className="size-3.5 shrink-0" />
            <span>Ostatnio oglądał:</span>
            <span className="text-foreground font-medium">{formatDate(project.lastClientViewAt)}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="inline-flex items-center justify-between gap-2">
            Status projektu
            <ProjectStatusBadge status={project.status} />
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ProjectProgressBar completedSteps={completedSteps} totalSteps={steps.length} />

          <Separator />

          <div className="text-muted-foreground flex flex-col gap-2 text-sm">
            <div className="flex items-center gap-2">
              <CalendarIcon className="size-3.5 shrink-0" />
              <span>Utworzono:</span>
              <span className="text-foreground font-medium">{formatDate(project.createdAt)}</span>
            </div>
            {project.startedAt ? (
              <div className="flex items-center gap-2">
                <PlayIcon className="size-3.5 shrink-0" />
                <span>Uruchomiono:</span>
                <span className="text-foreground font-medium">{formatDate(project.startedAt)}</span>
              </div>
            ) : null}
            {project.completedAt ? (
              <div className="flex items-center gap-2">
                <CheckIcon className="size-3.5 shrink-0" />
                <span>Zakończono:</span>
                <span className="text-foreground font-medium">{formatDate(project.completedAt)}</span>
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <RefreshCwIcon className="size-3.5 shrink-0" />
              <span>Zaktualizowano:</span>
              <span className="text-foreground font-medium">{formatDate(project.updatedAt)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {showActions ? (
        <Card>
          <CardHeader>
            <CardTitle>Akcje</CardTitle>
          </CardHeader>
          <CardContent>
            {isDraft ? (
              <div className="flex gap-2">
                {atLimit ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="flex-1">
                        <Button className="w-full" disabled startIcon={<PlayIcon />}>
                          Aktywuj projekt
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Osiągnięto limit projektów w tym okresie. Aktywacja możliwa w nowym okresie rozliczeniowym.
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        className="flex-1"
                        disabled={isPending}
                        startIcon={isPending ? <Loader2Icon className="animate-spin" /> : <PlayIcon />}
                      >
                        Aktywuj projekt
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Aktywować projekt?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Klient otrzyma powiadomienie e-mail z linkiem do projektu. Po aktywacji nie będzie można
                          usunąć projektu.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Anuluj</AlertDialogCancel>
                        <AlertDialogAction onClick={handleActivate}>Aktywuj</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-label="Więcej opcji" disabled={isPending} size="icon" variant="outline">
                      <MoreHorizontalIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        setIsDeleteOpen(true);
                      }}
                      variant="error"
                    >
                      <Trash2Icon />
                      Usuń projekt
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialog onOpenChange={setIsDeleteOpen} open={isDeleteOpen}>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Usunąć projekt?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tej operacji nie można cofnąć. Wszystkie dane projektu zostaną trwale usunięte.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Anuluj</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete}>Usuń</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : null}

            {isActive ? (
              <div className="flex gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      className="flex-1"
                      disabled={isPending}
                      startIcon={isPending ? <Loader2Icon className="animate-spin" /> : <CheckIcon />}
                      variant={completedSteps === steps.length ? "default" : "secondary"}
                    >
                      Zakończ projekt
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Zakończyć projekt?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {completedSteps < steps.length
                          ? "Nie wszystkie etapy zostały ukończone. Czy na pewno chcesz zakończyć projekt? Wszystkie pozostałe etapy zostaną automatycznie oznaczone jako ukończone."
                          : "Projekt zostanie oznaczony jako zakończony. Etapy będą zablokowane przed dalszą edycją."}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Anuluj</AlertDialogCancel>
                      <AlertDialogAction onClick={handleComplete}>Zakończ</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-label="Więcej opcji" disabled={isPending} size="icon" variant="outline">
                      <MoreHorizontalIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleCopyLink}>
                      <CopyIcon />
                      Kopiuj link dla klienta
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : null}

            {isCompleted ? (
              <Button className="w-full" onClick={handleCopyLink} startIcon={<LinkIcon />} variant="outline">
                Kopiuj link dla klienta
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
