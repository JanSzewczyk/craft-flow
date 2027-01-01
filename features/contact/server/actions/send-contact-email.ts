"use server";

import { getLogger } from "@logtape/logtape";
import { render } from "@react-email/render";
import { type CreateEmailResponseSuccess, Resend } from "resend";
import { env } from "~/data/env/server";
import { ContactEmail } from "~/features/contact/components/templates/contact-email";
import type { ContactFormData } from "~/features/contact/schemas/contact-schema";
import type { ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "contact", "actions"]);

const resend = new Resend(env.RESEND_API_KEY);

export async function sendContactEmail(contactData: ContactFormData): ActionResponse<CreateEmailResponseSuccess> {
  return withRequestContext(async (): ActionResponse<CreateEmailResponseSuccess> => {
    log.info("Received contact form submission", { subject: contactData.subject });

    try {
      const emailHtml = await render(ContactEmail({ data: contactData }));
      log.debug("Email HTML rendered successfully", { htmlLength: emailHtml.length });

      const subjectLabels: Record<string, string> = {
        demo: "Prezentacja systemu (Demo)",
        other: "Inne",
        pricing: "Zapytanie o cennik",
        support: "Pomoc techniczna"
      };

      const emailSubject = `[CraftFlow] ${subjectLabels[contactData.subject] || contactData.subject}`;

      log.debug("Sending email via Resend", { subject: emailSubject });

      const { error, data } = await resend.emails.send({
        from: "CraftFlow <craft-flow-contact@resend.dev>",
        html: emailHtml,
        subject: emailSubject,
        to: env.CONTACT_EMAIL_TO
      });

      if (error) {
        // Not the whole provider error: its message can quote an email address
        log.error("Resend API returned an error", { errorName: error.name, statusCode: error.statusCode });
        return {
          error: "Nie udało się wysłać wiadomości. Spróbuj ponownie później.",
          success: false
        };
      }

      log.info("Contact email sent successfully");
      return { data, success: true };
    } catch (error) {
      log.error("Unexpected error while sending contact email", { error });
      return {
        error: "Nie udało się wysłać wiadomości. Spróbuj ponownie później.",
        success: false
      };
    }
  });
}
