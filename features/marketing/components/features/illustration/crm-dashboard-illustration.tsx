import { Award, Clock, Plus, Search, Sprout, Star } from "lucide-react";

const CUSTOMERS = [
  {
    lastProject: "Renowacja szafy",
    name: "Anna Kowalska",
    status: "Stały Klient",
    statusColor: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
    statusIcon: Star,
    value: "4 200 PLN"
  },
  {
    lastProject: "Stół dębowy Loft",
    name: "Jan Nowak",
    status: "W trakcie",
    statusColor: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
    statusIcon: Clock,
    value: "7 800 PLN"
  },
  {
    lastProject: "Wycena: Krzesła",
    name: "Katarzyna Zielona",
    status: "Nowy",
    statusColor: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400",
    statusIcon: Sprout,
    value: "--"
  },
  {
    lastProject: "Kuchnia na wymiar",
    name: "Marek Wiśniewski",
    status: "Stały Klient",
    statusColor: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
    statusIcon: Star,
    value: "28 500 PLN"
  }
] as const;

export function CrmDashboardIllustration() {
  return (
    <div className="relative rounded-2xl bg-slate-200 p-2 shadow-2xl dark:bg-slate-800">
      <div className="aspect-[16/10] overflow-hidden rounded-xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex h-10 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <Award aria-hidden="true" className="text-primary size-4" />
            <span className="text-foreground text-xs font-bold">Baza Klientów</span>
          </div>
          <div className="flex gap-2">
            <div className="flex size-6 items-center justify-center rounded bg-slate-200 dark:bg-slate-800">
              <Search aria-hidden="true" className="size-3 text-slate-400" />
            </div>
            <div className="bg-primary flex size-6 items-center justify-center rounded text-white">
              <Plus aria-hidden="true" className="size-3" />
            </div>
          </div>
        </div>
        {/* Table */}
        <div className="overflow-x-auto p-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-slate-100 dark:border-slate-800">
                <th className="pb-2 font-medium">Klient</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Ostatnia realizacja</th>
                <th className="pb-2 text-right font-medium">Wartość</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {CUSTOMERS.map((customer) => {
                const StatusIcon = customer.statusIcon;
                return (
                  <tr key={customer.name}>
                    <td className="text-foreground py-3 font-bold">{customer.name}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-bold ${customer.statusColor}`}
                      >
                        <StatusIcon aria-hidden="true" className="size-[10px]" /> {customer.status}
                      </span>
                    </td>
                    <td className="text-muted-foreground py-3">{customer.lastProject}</td>
                    <td className="text-foreground py-3 text-right font-bold">{customer.value}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
