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
import { CompanyProfileForm } from "~/features/contractor/components";
import { updateCompanyProfileAction } from "~/features/contractor/server/actions/company/update-company-profile.action";
import { getCompanyProfile } from "~/features/contractor/server/services/company-profile.service";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "company-edit", "page"]);

export const metadata: Metadata = {
  title: "Edytuj dane firmy"
};

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) {
      log.error("User not authenticated");
      redirect("/sign-in");
    }

    const [error, data] = await getCompanyProfile(userId);
    if (error) {
      log.error("Failed to load company profile for edit", { userId, errorCode: error.code });
      throw error;
    }

    log.info("Successfully loaded company edit page data", { userId });
    return { data };
  });
}

export default async function CompanyEditPage() {
  const { data } = await loadData();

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
              <BreadcrumbLink asChild>
                <Link href="/app/company">Dane firmy</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Edytuj</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-heading-h1">Edytuj dane firmy</h1>
      </div>

      <CompanyProfileForm
        defaultValues={{
          companyName: data.companyName,
          industry: data.industry,
          phone: data.phone,
          nip: data.nip,
          regon: data.regon,
          email: data.email,
          address: data.address
            ? {
                street: data.address.street,
                postalCode: data.address.postalCode,
                city: data.address.city,
                country: data.address.country,
                additionalInfo: data.address.additionalInfo
              }
            : null
        }}
        onSaveAction={updateCompanyProfileAction}
      />
    </div>
  );
}
