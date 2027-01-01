import * as React from "react";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { SidebarInset, SidebarProvider } from "@szum-tech/design-system";
import { redirect } from "next/navigation";
import { Role } from "~/features/auth/constants/roles";
import { ClientHeader, ClientSidebar } from "~/features/crm/components";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "client", "layout"]);

async function loadData() {
  return withRequestContext(async () => {
    const { isAuthenticated, userId, sessionClaims } = await auth();

    if (!isAuthenticated || !userId) {
      log.error("User not authenticated on client portal layout");
      redirect("/sign-in");
    }

    const roles = sessionClaims?.metadata?.roles ?? [];
    if (!roles.includes(Role.CLIENT)) {
      log.warn("Non-client user attempted to access client portal", { userId });
      redirect("/");
    }

    log.info("Client portal layout auth guard passed", { userId });
  });
}

export default async function ClientPortalLayout({ children }: LayoutProps<"/client">) {
  await loadData();

  return (
    <SidebarProvider>
      <ClientSidebar />
      <SidebarInset>
        <ClientHeader />
        <div className="container flex w-full flex-1 flex-col p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
