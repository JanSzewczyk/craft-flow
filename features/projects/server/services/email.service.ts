import "server-only";
import { getLogger } from "@logtape/logtape";

const log = getLogger(["app", "projects-email", "service"]);

type ProjectActivationEmailParams = {
  contractorName: string;
  clientEmail: string;
  clientName: string;
  projectName: string;
  projectPublicToken: string;
};

export const emailService = {
  async sendProjectActivationEmail(_params: ProjectActivationEmailParams): Promise<void> {
    log.info("Wysyłanie emaila aktywacji projektu (mock)");
    // TODO: Integracja z Resend + React Email
    // W zależności od pricingu branding email
  }
};
