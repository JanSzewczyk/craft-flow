import { cache } from "react";

import { getLogger } from "@logtape/logtape";
import { Role } from "~/features/auth/constants/roles";
import { requireRole } from "~/features/auth/server/api/require-role";
import { getPlanFeatures } from "~/features/billing/server";
import { type TemplateFormData } from "~/features/templates/schemas/template-schema";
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
import { type ServiceResult } from "~/lib/services/errors";
import { SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { type Template } from "../db/schema";

const log = getLogger(["app", "templates", "service"]);

// ---------------------------------------------------------------------------
// Read service (cached for request deduplication during render)
// ---------------------------------------------------------------------------

export const getTemplateList = cache(async function ({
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

export const getTemplateLimits = cache(async function ({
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

  return [null, { used, max }];
});

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

async function checkOwnership(templateId: string, contractorId: string): Promise<SupabaseServiceResult<Template>> {
  const [err, existing] = await getTemplateById({ templateId });
  if (err) {
    log.error("Failed to fetch template", { templateId, operation: "checkOwnership", errorCode: err.code });
    return [err, null];
  }

  if (existing.contractorId !== contractorId) {
    log.warn("Ownership check failed: template belongs to another contractor", {
      templateId,
      contractorId,
      operation: "checkOwnership"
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
    log.warn("Role check failed", { contractorId, operation: "createTemplate", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [limitsErr] = await canAddTemplate(contractorId);
  if (limitsErr) {
    log.warn("Template limit reached", { contractorId, operation: "createTemplate", errorCode: limitsErr.code });
    return [limitsErr, null];
  }

  const { name, description, steps } = formData;
  const [createErr, template] = await createTemplateDb({
    contractorId,
    createTemplateData: {
      name,
      description,
      steps: steps.map((s, i) => ({ title: s.title, description: s.description ?? null, orderIndex: i }))
    }
  });
  if (createErr) {
    log.error("DB insert failed", { contractorId, operation: "createTemplate", errorCode: createErr.code });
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
    log.warn("Role check failed", { contractorId, operation: "updateTemplate", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [ownerErr] = await checkOwnership(templateId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const { name, description, steps } = formData;
  const [updateErr, updated] = await updateTemplateDb({
    id: templateId,
    updateInput: {
      name,
      description,
      steps: steps.map((s, i) => ({ title: s.title, description: s.description ?? null, orderIndex: i }))
    }
  });
  if (updateErr) {
    log.error("DB update failed", { contractorId, templateId, operation: "updateTemplate", errorCode: updateErr.code });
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
    log.warn("Role check failed", { contractorId, operation: "deleteTemplate", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [ownerErr] = await checkOwnership(templateId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const [deleteErr] = await deleteTemplateDb({ id: templateId });
  if (deleteErr) {
    log.error("DB delete failed", { contractorId, templateId, operation: "deleteTemplate", errorCode: deleteErr.code });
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
    log.warn("Role check failed", { contractorId, operation: "duplicateTemplate", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [limitsErr] = await canAddTemplate(contractorId);
  if (limitsErr) {
    log.warn("Template limit reached", { contractorId, operation: "duplicateTemplate", errorCode: limitsErr.code });
    return [limitsErr, null];
  }

  const [ownerErr, existing] = await checkOwnership(templateId, contractorId);
  if (ownerErr) return [ownerErr, null];

  const [createErr, template] = await createTemplateDb({
    contractorId: existing.contractorId,
    createTemplateData: {
      name: `[Kopia] ${existing.name}`,
      description: existing.description,
      steps: existing.steps
    }
  });
  if (createErr) {
    log.error("DB insert failed", {
      contractorId,
      templateId,
      operation: "duplicateTemplate",
      errorCode: createErr.code
    });
    return [createErr, null];
  }

  log.info("Template duplicated successfully", { contractorId, templateId, newTemplateId: template.id });
  return [null, template];
}
