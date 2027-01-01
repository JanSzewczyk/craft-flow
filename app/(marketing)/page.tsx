import type { Metadata } from "next";

import {
  BottomCtaSection,
  HeroSection,
  TestimonialsSection,
  WhyCraftFlowSection
} from "~/features/marketing/components";

export const metadata: Metadata = {
  description:
    "CraftFlow – koniec z telefonami od klientów. Portal dla rzemieślników, który pokazuje klientom postęp projektu w czasie rzeczywistym.",
  openGraph: {
    description: "Daj klientom link, nie numer telefonu. Pierwsze 14 dni za darmo.",
    title: "CraftFlow – Portal dla rzemieślników",
    type: "website"
  },
  title: "Strona główna"
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <WhyCraftFlowSection />
      <TestimonialsSection />
      <BottomCtaSection
        ctaHref="/pricing"
        ctaLabel="Załóż darmowe konto"
        heading="Gotowy na rewolucję w swoim warsztacie?"
        secondaryCtaHref="/contact"
        secondaryCtaLabel="Skontaktuj się z nami"
        socialProofCount="500+"
        socialProofLabel="warsztatów już korzysta"
        subheading="Zacznij korzystać z CraftFlow już dzisiaj. Pierwsze 14 dni za darmo."
        urgencyMessage="Tylko 10 miejsc w tym miesiącu"
      />
    </>
  );
}
