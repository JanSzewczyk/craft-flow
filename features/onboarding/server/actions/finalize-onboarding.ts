"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "~/features/auth/constants/roles";
import { setUserMetadata } from "~/features/auth/server/api/set-user-metadata";
import { EmailTemplateType, upsertContractorProfile, upsertEmailTemplate } from "~/features/contractor/server/db";
import { onboardingFormDataSchema } from "~/features/onboarding/schemas/onboarding-form-data-schema";
import { getOnboardingPlanConfig } from "~/features/onboarding/server";
import { getCachedOnboardingState, markOnboardingComplete } from "~/features/onboarding/server/db";
import { createTemplate } from "~/features/templates/server/db";
import type { RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding", "actions"]);

export async function finalizeOnboardingAction(): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { userId, isAuthenticated } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthorized access attempt", { action: "finalizeOnboarding" });
      return { error: "Nie jesteś zalogowany", success: false };
    }

    const config = await getOnboardingPlanConfig();
    if (!config) {
      log.error("No active plan found", { userId });
      return { error: "Nie znaleziono aktywnego planu", success: false };
    }

    const { features } = config;

    log.info("Finalizing onboarding", { userId });

    const [getError, state] = await getCachedOnboardingState({ contractorId: userId });
    if (getError) {
      log.error("Failed to fetch onboarding state", { errorCode: getError.code, userId });
      return { error: "Nie znaleziono stanu onboardingu", success: false };
    }

    const formData = {
      branding: state.branding,
      companyDetails: state.companyDetails,
      emailConfig: state.emailConfig,
      templateConfig: state.templateConfig
    };
    const parsed = onboardingFormDataSchema.safeParse(formData);
    if (!parsed.success) {
      log.warn("Onboarding form data validation failed", { errors: parsed.error.issues, userId });
      return { error: "Niekompletne dane onboardingu", success: false };
    }

    const { companyDetails, templateConfig, emailConfig, branding } = parsed.data;

    const [profileError] = await upsertContractorProfile({
      contractorId: userId,
      data: {
        addressId: null,
        companyName: companyDetails.companyName,
        email: companyDetails.email,
        industry: companyDetails.industry,
        nip: companyDetails.nip,
        phone: companyDetails.phone,
        regon: companyDetails.regon,
        ...(features.branding ? branding : {})
      }
    });
    if (profileError) {
      log.error("Failed to upsert contractor profile", { errorCode: profileError.code, userId });
      return { error: "Nie udało się zapisać profilu firmy", success: false };
    }

    if (features.whitelabelEmails && emailConfig) {
      const [emailTemplateError] = await upsertEmailTemplate({
        contractorId: userId,
        data: { body: emailConfig.emailBody, subject: emailConfig.emailSubject, type: EmailTemplateType.WELCOME }
      });
      if (emailTemplateError) {
        log.error("Failed to upsert email template", { errorCode: emailTemplateError.code, userId });
        return { error: "Nie udało się zapisać szablonu e-mail", success: false };
      }
    }

    if (templateConfig) {
      const [templateError] = await createTemplate({
        contractorId: userId,
        createTemplateData: {
          description: templateConfig.description,
          name: templateConfig.name,
          steps: templateConfig.steps.map((s, i) => ({
            description: s.description ?? null,
            orderIndex: i,
            title: s.title
          }))
        }
      });
      if (templateError) {
        log.error("Failed to create template", { errorCode: templateError.code, userId });
        return { error: "Nie udało się zapisać szablonu", success: false };
      }
    }

    const [markResult, metadataResult] = await Promise.all([
      markOnboardingComplete({ contractorId: userId }),
      setUserMetadata(userId, {
        onboardingComplete: true,
        roles: [Role.CONTRACTOR]
      })
    ]);

    const [markError] = markResult;
    if (markError) {
      log.error("Failed to mark onboarding complete", { errorCode: markError.code, userId });
      return { error: "Nie udało się zakończyć onboardingu", success: false };
    }

    const [metadataError] = metadataResult;
    if (metadataError) {
      log.error("Failed to update user metadata after onboarding", { userId });
      return { error: "Nie udało się zaktualizować profilu", success: false };
    }

    log.info("Onboarding finalized successfully", { userId });
    revalidatePath("/app/templates");
    redirect("/onboarding/success");
  });
}
