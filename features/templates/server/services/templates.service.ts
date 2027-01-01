import { getLogger } from "@logtape/logtape";
import * as React from "react";
import { Role } from "~/features/auth/constants/roles";
import { requireRole } from "~/features/auth/server/api/require-role";
import { getPlanFeatures } from "~/features/billing/server";
import type { TemplateFormData } from "~/features/templates/schemas/template-schema";
import {
  createTemplate as createTemplateDb,
  deleteTemplate as deleteTemplateDb,
  updateTemplate as updateTemplateDb
} from "~/features/templates/server/db/mutations";
import {
  getTemplateById,
  getTemplateCountByContractor,
  getTemplateListByContractor,
  type TemplateListOptions,
  type TemplateListResult
} from "~/features/templates/server/db/queries";
import { canAddTemplate } from "~/features/templates/server/permissions";
import type { ServiceResult } from "~/lib/services/errors";
import { SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import type { Template } from "../db/schema";

const log = getLogger(["app", "templates", "service"]);

// ---------------------------------------------------------------------------
// Read service (cached for request deduplication during render)
// ---------------------------------------------------------------------------

export const getTemplateList = React.cache(async function ({
  contractorId,
  options
}: {
  contractorId: string;
  options: TemplateListOptions;
}): Promise<SupabaseServiceResult<TemplateListResult>> {
  // The search text may hold a name or an email
  const { search, ...filters } = options;
  log.info("Loading template list", { contractorId, ...filters, hasSearch: Boolean(search) });

  return getTemplateListByContractor({ contractorId, options });
});

export type TemplateLimits = {
  used: number;
  max: number | null;
};

export const getTemplateLimits = React.cache(async function ({
  contractorId
}: {
  contractorId: string;
}): Promise<SupabaseServiceResult<TemplateLimits>> {
  log.info("Loading template limits", { contractorId });

  const [countError, used] = await getTemplateCountByContractor({ contractorId });
  if (countError) {
    log.error("Failed to count templates", { contractorId, errorCode: countError.code });
    return [countError, null];
  }

  const {
    limitations: { templates: max }
  } = await getPlanFeatures();

  return [null, { max, used }];
});

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

async function checkOwnership(templateId: string, contractorId: string): Promise<SupabaseServiceResult<Template>> {
  const [err, existing] = await getTemplateById({ templateId });
  if (err) {
    log.error("Failed to fetch template", { errorCode: err.code, operation: "checkOwnership", templateId });
    return [err, null];
  }

  if (existing.contractorId !== contractorId) {
    log.warn("Ownership check failed: template belongs to another contractor", {
      contractorId,
      operation: "checkOwnership",
      templateId
    });
    return [SupabaseServiceError.unauthorized(), null];
  }

  return [null, existing];
}

// ---------------------------------------------------------------------------
// Mutation service
// ---------------------------------------------------------------------------

export type TemplateMutationResult<T> = ServiceResult<T>;

export async function createTemplate({
  contractorId,
  formData
}: {
  contractorId: string;
  formData: TemplateFormData;
}): Promise<TemplateMutationResult<Template>> {
  log.info("Creating template", { contractorId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, errorCode: roleErr.code, operation: "createTemplate" });
    return [roleErr, null];
  }

  const [limitsErr] = await canAddTemplate(contractorId);
  if (limitsErr) {
    log.warn("Template limit reached", { contractorId, errorCode: limitsErr.code, operation: "createTemplate" });
    return [limitsErr, null];
  }

  const { name, description, steps } = formData;
  const [createErr, template] = await createTemplateDb({
    contractorId,
    createTemplateData: {
      description,
      name,
      steps: steps.map((s, i) => ({ description: s.description ?? null, orderIndex: i, title: s.title }))
    }
  });
  if (createErr) {
    log.error("DB insert failed", { contractorId, errorCode: createErr.code, operation: "createTemplate" });
    return [createErr, null];
  }

  log.info("Template created successfully", { contractorId, templateId: template.id });
  return [null, template];
}

export async function updateTemplate({
  contractorId,
  templateId,
  formData
}: {
  contractorId: string;
  templateId: string;
  formData: TemplateFormData;
}): Promise<TemplateMutationResult<Template>> {
  log.info("Updating template", { contractorId, templateId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, errorCode: roleErr.code, operation: "updateTemplate" });
    return [roleErr, null];
  }

  const [ownerErr] = await checkOwnership(templateId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const { name, description, steps } = formData;
  const [updateErr, updated] = await updateTemplateDb({
    id: templateId,
    updateInput: {
      description,
      name,
      steps: steps.map((s, i) => ({ description: s.description ?? null, orderIndex: i, title: s.title }))
    }
  });
  if (updateErr) {
    log.error("DB update failed", { contractorId, errorCode: updateErr.code, operation: "updateTemplate", templateId });
    return [updateErr, null];
  }

  log.info("Template updated successfully", { contractorId, templateId });
  return [null, updated];
}

export async function deleteTemplate({
  contractorId,
  templateId
}: {
  contractorId: string;
  templateId: string;
}): Promise<TemplateMutationResult<{ id: string }>> {
  log.info("Deleting template", { contractorId, templateId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, errorCode: roleErr.code, operation: "deleteTemplate" });
    return [roleErr, null];
  }

  const [ownerErr] = await checkOwnership(templateId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const [deleteErr] = await deleteTemplateDb({ id: templateId });
  if (deleteErr) {
    log.error("DB delete failed", { contractorId, errorCode: deleteErr.code, operation: "deleteTemplate", templateId });
    return [deleteErr, null];
  }

  log.info("Template deleted successfully", { contractorId, templateId });
  return [null, { id: templateId }];
}

export async function duplicateTemplate({
  contractorId,
  templateId
}: {
  contractorId: string;
  templateId: string;
}): Promise<TemplateMutationResult<Template>> {
  log.info("Duplicating template", { contractorId, templateId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, errorCode: roleErr.code, operation: "duplicateTemplate" });
    return [roleErr, null];
  }

  const [limitsErr] = await canAddTemplate(contractorId);
  if (limitsErr) {
    log.warn("Template limit reached", { contractorId, errorCode: limitsErr.code, operation: "duplicateTemplate" });
    return [limitsErr, null];
  }

  const [ownerErr, existing] = await checkOwnership(templateId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const [createErr, template] = await createTemplateDb({
    contractorId: existing.contractorId,
    createTemplateData: {
      description: existing.description,
      name: `[Kopia] ${existing.name}`,
      steps: existing.steps
    }
  });
  if (createErr) {
    log.error("DB insert failed", {
      contractorId,
      errorCode: createErr.code,
      operation: "duplicateTemplate",
      templateId
    });
    return [createErr, null];
  }

  log.info("Template duplicated successfully", { contractorId, newTemplateId: template.id, templateId });
  return [null, template];
}
