import { getLogger } from "@logtape/logtape";
import { Badge, Button, Card, CardContent, Header } from "@szum-tech/design-system";
import { WrenchIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type * as React from "react";
import { BrandLogo } from "~/features/marketing/components/brand-logo";
import { ClientTracker, GuestTimeline } from "~/features/projects/components";
import { updateClientViewAction } from "~/features/projects/server/actions/update-client-view.action";
import { getPublicProjectView } from "~/features/projects/server/services/projects.service";
import { ProjectStatus } from "~/features/projects/types/project";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "guest-project", "page"]);

async function loadData({ token }: { token: string }) {
  return withRequestContext(async () => {
    const [error, publicProjectView] = await getPublicProjectView({ token });

    if (error) {
      log.warn("Failed to load public project", { errorCode: error.code });
      notFound();
    }

    log.info("Successfully loaded public project", { projectId: publicProjectView.id });
    return { publicProjectView };
  });
}

export async function generateMetadata({ params }: PageProps<"/status/[token]">): Promise<Metadata> {
  return withRequestContext(async () => {
    const { token } = await params;
    const [, project] = await getPublicProjectView({ token });

    return { title: project ? `${project.name} | CraftFlow` : "Projekt | CraftFlow" };
  });
}

export default async function GuestProjectPage({ params }: PageProps<"/status/[token]">) {
  const { token } = await params;
  const { publicProjectView } = await loadData({ token });

  const { contractor } = publicProjectView;
  const activeStep = publicProjectView.steps.find((s) => !s.isCompleted) ?? null;
  const year = new Date().getFullYear();

  return (
    <div
      className="flex min-h-screen flex-col"
      style={contractor.brandColor ? ({ "--primary": contractor.brandColor } as React.CSSProperties) : undefined}
    >
      <Header>
        <div className="flex w-full items-center justify-between">
          {contractor.logoUrl ? (
            <Image
              alt={contractor.companyName}
              className="object-contain"
              height={40}
              src={contractor.logoUrl}
              width={120}
            />
          ) : (
            <BrandLogo />
          )}
          <Button asChild size="sm">
            <Link href={`/sign-up?invite=${token}&email=${encodeURIComponent(publicProjectView.client.email)}`}>
              Utwórz konto
            </Link>
          </Button>
        </div>
      </Header>

      <ClientTracker onTrackAction={updateClientViewAction} token={token} />

      <main className="flex-1 px-4 pt-24 pb-16 sm:px-6">
        <div className="container-3xl">
          <div className="mb-12 text-center">
            <div className="bg-muted mb-6 inline-flex size-16 items-center justify-center rounded-full">
              <WrenchIcon className="text-primary size-7" />
            </div>
            <p className="text-primary text-heading-h4 mb-2 uppercase">Projekt: {publicProjectView.name}</p>
            <h1 className="text-display-md mb-4">Sprawdź postępy realizacji {publicProjectView.name}</h1>
            {activeStep && publicProjectView.status === ProjectStatus.ACTIVE ? (
              <Badge className="mt-2" variant="outline">
                Aktualnie: {activeStep.title}
              </Badge>
            ) : null}
          </div>

          <GuestTimeline project={publicProjectView} />

          <Card className="mt-12 text-center">
            <CardContent className="flex flex-col items-center gap-4 py-8">
              <h4 className="text-lg font-bold">Chcesz historię wszystkich swoich zleceń w jednym miejscu?</h4>
              <p className="text-muted-foreground max-w-md text-sm">
                Załóż konto, aby śledzić postępy, przeglądać historię i kontaktować się z wykonawcami bezpośrednio.
              </p>
              <Button asChild>
                <Link href={`/sign-up?invite=${token}&email=${encodeURIComponent(publicProjectView.client.email)}`}>
                  Zarejestruj się
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-border bg-background border-t">
        <div className="container py-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-muted-foreground text-body-sm">Copyright © {year} CraftFlow</p>

            <div className="flex items-center gap-4">
              <Link
                className="text-muted-foreground hover:text-foreground text-body-xs transition-colors duration-200"
                href="/privacy"
              >
                Polityka prywatności
              </Link>
              <Link
                className="text-muted-foreground hover:text-foreground text-body-xs transition-colors duration-200"
                href="/terms"
              >
                Regulamin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
