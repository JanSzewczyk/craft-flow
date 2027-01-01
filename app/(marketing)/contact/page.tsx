import type { Metadata } from "next";

import { ContactHeader, ContactSection } from "~/features/contact/components";
import { sendContactEmail } from "~/features/contact/server/actions/send-contact-email";

export const metadata: Metadata = {
  description: "Masz pytanie do CraftFlow? Napisz do nas – odpowiemy w ciągu 24 godzin.",
  openGraph: {
    description: "Skontaktuj się z zespołem CraftFlow.",
    title: "Kontakt – CraftFlow",
    type: "website"
  },
  title: "Kontakt"
};

export default function ContactPage() {
  return (
    <>
      <ContactHeader description="Masz pytanie? Chętnie odpowiemy." title="Skontaktuj się z nami" />
      <ContactSection onSubmitAction={sendContactEmail} />
    </>
  );
}
