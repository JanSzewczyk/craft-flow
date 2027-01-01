import type { Metadata } from "next";

import {
  AboutHeroSection,
  BottomCtaSection,
  HistorySection,
  TeamSection,
  ValuesSection
} from "~/features/marketing/components";

export const metadata: Metadata = {
  description:
    "Poznaj historię CraftFlow – zbudowane przez rzemieślnika dla rzemieślników. Nasza misja: koniec z telefonami od klientów.",
  openGraph: {
    description: "Zbudowane przez rzemieślnika dla rzemieślników.",
    title: "O nas – CraftFlow",
    type: "website"
  },
  title: "O nas"
};

export default function AboutUsPage() {
  return (
    <div className="bg-muted/30">
      <AboutHeroSection />
      <HistorySection />
      <ValuesSection />
      <TeamSection />
      <BottomCtaSection
        ctaHref="/pricing"
        ctaLabel="Wypróbuj CraftFlow za darmo"
        heading="Dołącz do społeczności rzemieślników"
        socialProofCount="200+"
        socialProofLabel="klientów zadowolonych"
        subheading="Zacznij 14-dniowy bezpłatny okres próbny. Bez karty kredytowej."
        urgencyMessage="Ostatnia szansa na ten miesiąc"
      />
    </div>
  );
}
