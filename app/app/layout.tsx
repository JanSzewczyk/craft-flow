import { SidebarInset, SidebarProvider } from "@szum-tech/design-system";
import type * as React from "react";
import { getUserPlan } from "~/features/billing/server";
import { AppHeader, AppSidebar } from "~/features/contractor/components";
import { withRequestContext } from "~/lib/request-context";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  return withRequestContext(async () => {
    const [, plan] = await getUserPlan();

    return (
      <SidebarProvider>
        <AppSidebar plan={plan?.name} />
        <SidebarInset>
          <AppHeader />
          <div className="container-7xl w-full flex-1 p-4 md:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    );
  });
}
