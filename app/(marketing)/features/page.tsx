import { CameraIcon } from "lucide-react";
import type { Metadata } from "next";

import {
  CrmDashboardIllustration,
  FeatureSection,
  FeaturesHero,
  SmartLinksIllustration,
  TimelineIllustration
} from "~/features/marketing/components";
import { FEATURES_CONFIG } from "~/features/marketing/constants";

export const metadata: Metadata = {
  description:
    "Oś czasu projektu, portal klienta, CRM, szablony etapów i automatyczne maile – wszystko w jednym narzędziu dla rzemieślników.",
  openGraph: {
    description: "Wszystko, czego potrzebujesz do zarządzania zleceniami.",
    title: "Funkcje CraftFlow",
    type: "website"
  },
  title: "Funkcje"
};

const ILLUSTRATIONS = {
  crmDashboard: <CrmDashboardIllustration />,
  smartLinks: <SmartLinksIllustration />,
  timeline: <TimelineIllustration />
} as const;

const CTA_ICONS = {
  camera: <CameraIcon aria-hidden="true" />
} as const;

export default function FeaturesPage() {
  return (
    <div className="bg-muted/30">
      <FeaturesHero />

      {FEATURES_CONFIG.map((config) => (
        <FeatureSection
          badge={config.badge}
          ctaHref={config.ctaHref}
          ctaIcon={config.ctaIcon ? CTA_ICONS[config.ctaIcon] : undefined}
          ctaLabel={config.ctaLabel}
          description={config.description}
          featurePoints={config.featurePoints}
          heading={config.heading}
          illustration={ILLUSTRATIONS[config.illustrationKey]}
          key={config.heading}
          layout={config.layout}
          stats={config.stats}
        />
      ))}
    </div>
  );
}
