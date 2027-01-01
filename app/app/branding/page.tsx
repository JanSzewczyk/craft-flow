import { type Metadata } from "next";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@szum-tech/design-system";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getPlanFeatures } from "~/features/billing/server";
import { BrandingEditor, UpgradePromptCard } from "~/features/contractor/components";
import { updateBrandingAction } from "~/features/contractor/server/actions/branding/update-branding.action";
import { uploadLogoAction } from "~/features/contractor/server/actions/branding/upload-logo.action";
import { getBrandingData } from "~/features/contractor/server/services/branding.service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "branding", "page"]);

export const metadata: Metadata = {
  title: "Branding"
};

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const {
      features: { branding: hasBranding }
    } = await getPlanFeatures();

    if (!hasBranding) {
      log.info("Plan does not include branding", { userId });
      return { hasBranding: false as const, data: null };
    }

    const [error, data] = await getBrandingData(userId);
    if (error) {
      log.error("Failed to load branding data", { userId, errorCode: error.code });
      throw error;
    }

    log.info("Successfully loaded branding page data", { userId });
    return { hasBranding: true as const, data };
  });
}

export default async function BrandingPage() {
  const { hasBranding, data } = await loadData();

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumb className="mb-2">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/app/dashboard">Craft Flow</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Branding</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-heading-h1">Branding</h1>
        <p className="text-lead text-muted-foreground">Dostosuj wygląd swojej marki</p>
      </div>

      {hasBranding ? (
        <BrandingEditor
          defaultValues={{
            brandColor: data.brandColor ?? undefined,
            logoUrl: data.logoUrl
          }}
          onSaveAction={updateBrandingAction}
          uploadLogoAction={uploadLogoAction}
        />
      ) : (
        <UpgradePromptCard variant="branding" />
      )}
    </div>
  );
}
