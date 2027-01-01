import { cache } from "react";

import { getLogger } from "@logtape/logtape";
import { Role } from "~/features/auth/constants/roles";
import { requireRole } from "~/features/auth/server/api/require-role";
import { type BrandingFormData } from "~/features/contractor/schemas/branding-schema";
import { type EmailFormData } from "~/features/contractor/schemas/email-schema";
import { updateContractorProfile } from "~/features/contractor/server/db/contractor-profile/mutations";
import { getContractorProfile } from "~/features/contractor/server/db/contractor-profile/queries";
import { type ContractorProfile } from "~/features/contractor/server/db/contractor-profile/schema";
import { upsertEmailTemplate } from "~/features/contractor/server/db/email-templates/mutations";
import { getEmailTemplateByType } from "~/features/contractor/server/db/email-templates/queries";
import { type EmailTemplate, EmailTemplateType } from "~/features/contractor/server/db/email-templates/schema";
import { canEditBranding, canEditEmailTemplates } from "~/features/contractor/server/permissions";
import { type ServiceResult } from "~/lib/services/errors";

const log = getLogger(["app", "branding", "service"]);

// ---------------------------------------------------------------------------
// Read (cached)
// ---------------------------------------------------------------------------

export type BrandingData = Pick<ContractorProfile, "brandColor" | "logoUrl">;

export const getBrandingData = cache(async function (userId: string): Promise<ServiceResult<BrandingData>> {
  log.info("Loading branding data", { userId });

  const [profileErr, profile] = await getContractorProfile({ contractorId: userId });
  if (profileErr) {
    log.error("Failed to load contractor profile", { userId, errorCode: profileErr.code });
    return [profileErr, null];
  }

  return [null, { brandColor: profile.brandColor, logoUrl: profile.logoUrl }];
});

export type EmailTemplateData = {
  subject: string;
  body: string;
};

export const getEmailTemplateData = cache(async function ({
  contractorId
}: {
  contractorId: string;
}): Promise<ServiceResult<EmailTemplateData | null>> {
  log.info("Loading email template data", { contractorId });

  const [templateErr, template] = await getEmailTemplateByType({
    contractorId,
    type: EmailTemplateType.WELCOME
  });
  if (templateErr) {
    if (templateErr.code === "not_found") {
      return [null, null];
    }
    log.error("Failed to load email template", { contractorId, errorCode: templateErr.code });
    return [templateErr, null];
  }

  return [null, { subject: template.subject, body: template.body }];
});

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

export async function updateBranding({
  contractorId,
  data
}: {
  contractorId: string;
  data: BrandingFormData;
}): Promise<ServiceResult<BrandingData>> {
  log.info("Updating branding", { contractorId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, operation: "updateBranding", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [permErr] = await canEditBranding();
  if (permErr) {
    log.warn("Permission denied", { contractorId, operation: "updateBranding", errorCode: permErr.code });
    return [permErr, null];
  }

  const [updateErr, updated] = await updateContractorProfile({
    contractorId,
    data: { brandColor: data.brandColor, logoUrl: data.logoUrl }
  });
  if (updateErr) {
    log.error("DB update failed", { contractorId, operation: "updateBranding", errorCode: updateErr.code });
    return [updateErr, null];
  }

  log.info("Branding updated successfully", { contractorId });
  return [null, { brandColor: updated.brandColor, logoUrl: updated.logoUrl }];
}

export async function saveEmailTemplate({
  contractorId,
  data
}: {
  contractorId: string;
  data: EmailFormData;
}): Promise<ServiceResult<EmailTemplate>> {
  log.info("Saving email template", { contractorId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, operation: "saveEmailTemplate", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [permErr] = await canEditEmailTemplates();
  if (permErr) {
    log.warn("Permission denied", { contractorId, operation: "saveEmailTemplate", errorCode: permErr.code });
    return [permErr, null];
  }

  const [dbErr, template] = await upsertEmailTemplate({
    contractorId,
    data: { type: EmailTemplateType.WELCOME, subject: data.emailSubject, body: data.emailBody }
  });
  if (dbErr) {
    log.error("DB upsert failed", { contractorId, operation: "saveEmailTemplate", errorCode: dbErr.code });
    return [dbErr, null];
  }

  log.info("Email template saved successfully", { contractorId });
  return [null, template];
}
