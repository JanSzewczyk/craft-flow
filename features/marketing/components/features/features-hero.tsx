import { Status } from "@szum-tech/design-system";
import { LayoutList, Palette, User } from "lucide-react";

export function FeaturesHero() {
  return (
    <section className="py-20 sm:py-24">
      <div className="container mx-auto px-6 text-center">
        <h1 className="text-display-lg text-foreground mx-auto max-w-200">Funkcje stworzone dla Twojego warsztatu.</h1>
        <div className="mt-8 flex flex-wrap justify-center gap-3 md:gap-6">
          <Status variant="primary">
            <User aria-hidden="true" className="size-4" /> Portal Klienta
          </Status>
          <Status variant="primary">
            <LayoutList aria-hidden="true" className="size-4" /> Zarządzanie Projektami
          </Status>
          <Status variant="primary">
            <Palette aria-hidden="true" className="size-4" /> Branding Firmowy
          </Status>
        </div>
      </div>
    </section>
  );
}
