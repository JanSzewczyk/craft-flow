"use server";

import { auth } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "~/features/auth/constants/roles";
import { setUserMetadata } from "~/features/auth/server/api/set-user-metadata";
import { upsertContractorProfile, upsertEmailTemplate, EmailTemplateType } from "~/features/contractor/server/db";
import { onboardingFormDataSchema } from "~/features/onboarding/schemas/onboarding-form-data-schema";
import { getOnboardingPlanConfig } from "~/features/onboarding/server";
import { getCachedOnboardingState, markOnboardingComplete } from "~/features/onboarding/server/db";
import { createTemplate } from "~/features/templates/server/db";
import { type RedirectAction } from "~/lib/action-types";
import { withRequestContext } from "~/lib/request-context";

const log = getLogger(["app", "onboarding", "actions"]);

export async function finalizeOnboardingAction(): RedirectAction {
  return withRequestContext(async (): RedirectAction => {
    const { userId, isAuthenticated } = await auth();
    if (!isAuthenticated) {
      log.warn("Unauthorized access attempt", { action: "finalizeOnboarding" });
      return { success: false, error: "Nie jesteś zalogowany" };
    }

    const config = await getOnboardingPlanConfig();
    if (!config) {
      log.error("No active plan found", { userId });
      return { success: false, error: "Nie znaleziono aktywnego planu" };
    }

    const { features } = config;

    log.info("Finalizing onboarding", { userId });

    const [getError, state] = await getCachedOnboardingState({ contractorId: userId });
    if (getError) {
      log.error("Failed to fetch onboarding state", { userId, errorCode: getError.code });
      return { success: false, error: "Nie znaleziono stanu onboardingu" };
    }

    const formData = {
      companyDetails: state.companyDetails,
      branding: state.branding,
      templateConfig: state.templateConfig,
      emailConfig: state.emailConfig
    };
    const parsed = onboardingFormDataSchema.safeParse(formData);
    if (!parsed.success) {
      log.warn("Onboarding form data validation failed", { userId, errors: parsed.error.issues });
      return { success: false, error: "Niekompletne dane onboardingu" };
    }

    const { companyDetails, templateConfig, emailConfig, branding } = parsed.data;

    const [profileError] = await upsertContractorProfile({
      contractorId: userId,
      data: {
        companyName: companyDetails.companyName,
        industry: companyDetails.industry,
        phone: companyDetails.phone,
        nip: companyDetails.nip,
        regon: companyDetails.regon,
        email: companyDetails.email,
        addressId: null,
        ...(features.branding ? branding : {})
      }
    });
    if (profileError) {
      log.error("Failed to upsert contractor profile", { userId, errorCode: profileError.code });
      return { success: false, error: "Nie udało się zapisać profilu firmy" };
    }

    if (features.whitelabelEmails && emailConfig) {
      const [emailTemplateError] = await upsertEmailTemplate({
        contractorId: userId,
        data: { type: EmailTemplateType.WELCOME, subject: emailConfig.emailSubject, body: emailConfig.emailBody }
      });
      if (emailTemplateError) {
        log.error("Failed to upsert email template", { userId, errorCode: emailTemplateError.code });
        return { success: false, error: "Nie udało się zapisać szablonu e-mail" };
      }
    }

    if (templateConfig) {
      const [templateError] = await createTemplate({
        contractorId: userId,
        createTemplateData: {
          name: templateConfig.name,
          description: templateConfig.description,
          steps: templateConfig.steps.map((s, i) => ({
            title: s.title,
            description: s.description ?? null,
            orderIndex: i
          }))
        }
      });
      if (templateError) {
        log.error("Failed to create template", { userId, errorCode: templateError.code });
        return { success: false, error: "Nie udało się zapisać szablonu" };
      }
    }

    const [markResult, metadataResult] = await Promise.all([
      markOnboardingComplete({ contractorId: userId }),
      setUserMetadata(userId, {
        roles: [Role.CONTRACTOR],
        onboardingComplete: true
      })
    ]);

    const [markError] = markResult;
    if (markError) {
      log.error("Failed to mark onboarding complete", { userId, errorCode: markError.code });
      return { success: false, error: "Nie udało się zakończyć onboardingu" };
    }

    const [metadataError] = metadataResult;
    if (metadataError) {
      log.error("Failed to update user metadata after onboarding", { userId });
      return { success: false, error: "Nie udało się zaktualizować profilu" };
    }

    log.info("Onboarding finalized successfully", { userId });
    revalidatePath("/app/templates");
    redirect("/onboarding/success");
  });
}
