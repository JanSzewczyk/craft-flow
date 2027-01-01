import { CheckCircle, LinkIcon, Shield, Smartphone } from "lucide-react";

import type { FeatureSectionProps } from "~/features/marketing/components";

export type FeatureSectionConfig = Omit<FeatureSectionProps, "illustration" | "ctaIcon"> & {
  illustrationKey: "timeline" | "smartLinks" | "crmDashboard";
  ctaIcon?: "camera";
};

export const FEATURES_CONFIG: Array<FeatureSectionConfig> = [
  {
    badge: {
      icon: CheckCircle,
      label: "Automatyczne powiadomienia",
      variant: "success"
    },
    ctaIcon: "camera",
    ctaLabel: "Dodaj postęp",
    description:
      "Dodawaj etapy, wgrywaj zdjęcia i publikuj postępy jednym kliknięciem. System sam powiadomi klienta o aktualnym statusie prac.",
    heading: "Inteligentna Oś Czasu.",
    illustrationKey: "timeline",
    layout: "normal"
  },
  {
    badge: {
      icon: LinkIcon,
      label: "Smart Linki",
      variant: "primary"
    },
    description:
      "Klient otrzymuje unikalny, bezpieczny link, który otwiera jego osobisty portal na dowolnym urządzeniu. Żadnego logowania, żadnego przypominania haseł.",
    featurePoints: [
      {
        description: "Unikalne tokeny dla każdego klienta i projektu.",
        icon: Shield,
        title: "Bezpieczny dostęp"
      },
      {
        description: "Idealnie działa na smartfonach, tabletach i desktopach.",
        icon: Smartphone,
        title: "W pełni responsywne"
      }
    ],
    heading: "Smart Linki. Zapomnij o hasłach.",
    illustrationKey: "smartLinks",
    layout: "reversed"
  },
  {
    badge: {
      icon: Shield,
      label: "CRM & RODO",
      variant: "primary"
    },
    description:
      "Pełna baza klientów z historią wszystkich realizacji. Wszystko w jednym miejscu, bezpieczne i zgodne z RODO. Już nigdy nie zgubisz numeru do ulubionego klienta.",
    heading: "CRM dla Rzemieślnika.",
    illustrationKey: "crmDashboard",
    layout: "normal",
    stats: [
      { label: "Zgodność z RODO", value: "100%" },
      { label: "Historia prac", value: "∞" }
    ]
  }
];
