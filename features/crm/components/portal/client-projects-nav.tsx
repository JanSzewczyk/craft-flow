"use client";

import { Tabs, TabsList, TabsTrigger } from "@szum-tech/design-system";
import { usePathname, useRouter } from "next/navigation";

const TABS = [
  { label: "Aktywne", value: "/client" },
  { label: "Historia", value: "/client/history" }
] as const;

export function ClientProjectsNav() {
  const pathname = usePathname();
  const router = useRouter();

  const activeTab = TABS.find((t) => t.value === pathname)?.value ?? "/client";

  return (
    <Tabs onValueChange={(value) => router.push(value)} value={activeTab}>
      <TabsList>
        {TABS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
