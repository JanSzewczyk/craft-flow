"use server";

import { type CreateEmailResponseSuccess, Resend } from "resend";

import { getLogger } from "@logtape/logtape";
import { render } from "@react-email/render";
import { env } from "~/data/env/server";
import { type ContactFormData } from "~/features/contact/schemas/contact-schema";
import { type ActionResponse } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

import { ContactEmail } from "../../components/templates/contact-email";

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
        pricing: "Zapytanie o cennik",
        support: "Pomoc techniczna",
        other: "Inne"
      };

      const emailSubject = `[CraftFlow] ${subjectLabels[contactData.subject] || contactData.subject}`;

      log.debug("Sending email via Resend", { subject: emailSubject });

      const { error, data } = await resend.emails.send({
        from: "CraftFlow <craft-flow-contact@resend.dev>",
        to: env.CONTACT_EMAIL_TO,
        subject: emailSubject,
        html: emailHtml
      });

      if (error) {
        // Not the whole provider error: its message can quote an email address
        log.error("Resend API returned an error", { errorName: error.name, statusCode: error.statusCode });
        return {
          success: false,
          error: "Nie udało się wysłać wiadomości. Spróbuj ponownie później."
        };
      }

      log.info("Contact email sent successfully");
      return { success: true, data };
    } catch (error) {
      log.error("Unexpected error while sending contact email", { error });
      return {
        success: false,
        error: "Nie udało się wysłać wiadomości. Spróbuj ponownie później."
      };
    }
  });
}
