import "server-only";

import { getLogger } from "@logtape/logtape";
import { randomBytes } from "crypto";
import * as React from "react";
import { Role } from "~/features/auth/constants/roles";
import { requireRole } from "~/features/auth/server/api/require-role";
import { getBillingPeriodStart, getPlanFeatures } from "~/features/billing/server";
import { getContractorBrandingEnabled } from "~/features/billing/server/api/get-contractor-branding-enabled";
import { getContractorProfile } from "~/features/contractor/server/db/contractor-profile/queries";
import { getOptionalClientByContractorIdAndEmail } from "~/features/crm/server/db/queries";
import {
  createClient,
  getClientsForClerkUser,
  getContractorClient
} from "~/features/crm/server/services/clients.service";
import type { ProjectFormData } from "~/features/projects/schemas/project-schema";
import {
  createProjectByContractorId,
  createProjectSteps,
  updateProject,
  updateProjectLastClientViewAt,
  updateProjectStepCompletion
} from "~/features/projects/server/db/mutations";
import {
  getContractorByClientIdsAndContractorId,
  getContractorListByClientIds,
  getProjectById,
  getProjectByPublicToken,
  getProjectCountStartedSince,
  getProjectLastClientViewAt,
  getProjectListByClientIds
} from "~/features/projects/server/db/queries";
import type { Project } from "~/features/projects/server/db/schema";
import { canActivateProject } from "~/features/projects/server/permissions";
import { emailService } from "~/features/projects/server/services/email.service";
import type {
  ClientContractorListItem,
  ContractorListOptions,
  ContractorListResult
} from "~/features/projects/types/contractor";
import {
  type ClientProjectDetail,
  type ClientProjectListItem,
  type ClientProjectStep,
  type ProjectRow,
  ProjectStatus,
  type PublicProjectView
} from "~/features/projects/types/project";
import { getTemplateById } from "~/features/templates/server/db/queries";
import type { ServiceResult } from "~/lib/services/errors";
import { withTransaction } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

const log = getLogger(["app", "projects", "service"]);

export type {
  ClientContractorListItem,
  ClientProjectDetail,
  ClientProjectListItem,
  ClientProjectStep,
  ContractorListOptions,
  ContractorListResult,
  PublicProjectView
};

const TRACK_CLIENT_VIEW_THROTTLE_MS = 5 * 60 * 1000;

// ---------------------------------------------------------------------------
// Public project view (unauthenticated)
// ---------------------------------------------------------------------------

export const getPublicProjectView = React.cache(async function ({
  token
}: {
  token: string;
}): Promise<SupabaseServiceResult<PublicProjectView>> {
  const [projectErr, project] = await getProjectByPublicToken({ token });
  if (projectErr) return [projectErr, null];

  const contractorId = project.contractorId;

  const [[profileErr, profile], hasBranding] = await Promise.all([
    getContractorProfile({ contractorId }),
    getContractorBrandingEnabled(contractorId)
  ]);

  if (profileErr) {
    log.error("Failed to get contractor profile for public project view", {
      contractorId,
      errorCode: profileErr.code,
      projectId: project.id
    });
    return [profileErr, null];
  }

  const view: PublicProjectView = {
    client: {
      email: project.client.email,
      id: project.clientId,
      name: project.client.name
    },
    clientName: project.client.name,
    contractor: {
      brandColor: hasBranding ? profile.brandColor : null,
      companyName: profile.companyName,
      logoUrl: hasBranding ? profile.logoUrl : null
    },
    id: project.id,
    name: project.name,
    status: project.status as Extract<ProjectStatus, "ACTIVE" | "COMPLETED">,
    steps: project.steps.map((step) => ({
      completedAt: step.completedAt,
      createdAt: step.createdAt,
      description: step.description,
      id: step.id,
      isCompleted: step.isCompleted,
      orderIndex: step.orderIndex,
      title: step.title
    }))
  };

  return [null, view];
});

export async function trackClientView({ projectId }: { projectId: string }): Promise<ServiceResult<void>> {
  const [fetchErr, lastViewAt] = await getProjectLastClientViewAt({ projectId });
  if (fetchErr) return [fetchErr, null];

  const now = Date.now();
  if (lastViewAt && now - lastViewAt.getTime() < TRACK_CLIENT_VIEW_THROTTLE_MS) {
    return [null, undefined];
  }

  const [updateErr] = await updateProjectLastClientViewAt({ id: projectId });
  if (updateErr) {
    log.error("Failed to track client view", { errorCode: updateErr.code, operation: "trackClientView", projectId });
    return [updateErr, null];
  }

  return [null, undefined];
}

// ---------------------------------------------------------------------------
// Read service (cached for request deduplication during render)
// ---------------------------------------------------------------------------

export const getContractorProject = React.cache(async function ({
  contractorId,
  projectId
}: {
  contractorId: string;
  projectId: string;
}): Promise<SupabaseServiceResult<Project>> {
  log.info("Loading project detail", { contractorId, projectId });

  const [projectError, project] = await getProjectById({ projectId });
  if (projectError) {
    log.error("Failed to fetch project", { contractorId, errorCode: projectError.code, projectId });
    return [projectError, null];
  }

  if (project.contractorId !== contractorId) {
    log.warn("Ownership check failed: project belongs to another contractor", {
      contractorId,
      operation: "getProjectDetail",
      projectId
    });
    return [SupabaseServiceError.unauthorized(), null];
  }

  return [null, project];
});

// ---------------------------------------------------------------------------

export async function createProject({
  contractorId,
  formData
}: {
  contractorId: string;
  formData: ProjectFormData;
}): Promise<ServiceResult<ProjectRow>> {
  log.info("Creating project", { contractorId });

  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { contractorId, errorCode: roleErr.code, operation: "createProject" });
    return [roleErr, null];
  }

  let clientId: string;

  if (formData.client.mode === "existing") {
    const [clientErr] = await getContractorClient({ clientId: formData.client.clientId, contractorId });
    if (clientErr) {
      log.error("Failed to fetch client", {
        clientId: formData.client.clientId,
        contractorId,
        errorCode: clientErr.code,
        operation: "createProject"
      });
      return [clientErr, null];
    }

    clientId = formData.client.clientId;
  } else {
    const { name, email, phone } = formData.client;

    const [err, optionalClient] = await getOptionalClientByContractorIdAndEmail({ contractorId, email });
    if (err) {
      log.error("Failed to fetch optional client for duplicate check", {
        contractorId,
        errorCode: err.code,
        operation: "createProject"
      });
      return [err, null];
    }

    const duplicate = !!optionalClient;
    if (duplicate) {
      const dupErr = SupabaseServiceError.alreadyExists("Client");
      log.warn("Client with this email already exists", { contractorId, operation: "createProject" });
      return [dupErr, null];
    }
    const [createClientErr, newClient] = await createClient({
      contractorId,
      data: { email, name, phone }
    });
    if (createClientErr) {
      log.error("Failed to create new client", {
        contractorId,
        errorCode: createClientErr.code,
        operation: "createProject"
      });
      return [createClientErr, null];
    }

    clientId = newClient.id;
  }

  const [templateErr, template] = await getTemplateById({ templateId: formData.templateId });
  if (templateErr) {
    log.error("Failed to fetch template", {
      contractorId,
      errorCode: templateErr.code,
      operation: "createProject",
      templateId: formData.templateId
    });
    return [templateErr, null];
  }

  if (template.contractorId !== contractorId) {
    const ownerErr = SupabaseServiceError.unauthorized();
    log.warn("Template belongs to another contractor", {
      contractorId,
      operation: "createProject",
      templateId: formData.templateId
    });
    return [ownerErr, null];
  }

  try {
    const project = await withTransaction(async (tx) => {
      const publicToken = randomBytes(8).toString("hex");

      const [projectErr, createdProject] = await createProjectByContractorId({
        contractorId,
        data: {
          clientId,
          description: formData.description,
          name: formData.name,
          publicToken,
          status: ProjectStatus.DRAFT
        },
        dbClient: tx
      });
      if (projectErr) throw projectErr;

      if (template.steps.length > 0) {
        const [stepsErr] = await createProjectSteps({
          dbClient: tx,
          projectId: createdProject.id,
          steps: template.steps.map((s) => ({ description: s.description, orderIndex: s.orderIndex, title: s.title }))
        });
        if (stepsErr) throw stepsErr;
      }

      return createdProject;
    });

    log.info("Project created successfully", { contractorId, projectId: project.id });
    return [null, project];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Project");
    log.error("Failed to create project", { contractorId, errorCode: serviceError.code, operation: "createProject" });
    return [serviceError, null];
  }
}

const VALID_STATUS_TRANSITIONS: Partial<Record<ProjectStatus, ProjectStatus>> = {
  [ProjectStatus.DRAFT]: ProjectStatus.ACTIVE,
  [ProjectStatus.ACTIVE]: ProjectStatus.COMPLETED
};

export async function updateProjectStatus({
  contractorId,
  projectId,
  newStatus
}: {
  contractorId: string;
  projectId: string;
  newStatus: Extract<ProjectStatus, "ACTIVE" | "COMPLETED">;
}): Promise<ServiceResult<void>> {
  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) return [roleErr, null];

  const [profileErr, profile] = await getContractorProfile({ contractorId });
  if (profileErr) return [profileErr, null];

  const [projectErr, project] = await getContractorProject({ contractorId, projectId });
  if (projectErr) return [projectErr, null];

  if (VALID_STATUS_TRANSITIONS[project.status] !== newStatus) {
    log.warn("Invalid status transition", {
      contractorId,
      from: project.status,
      operation: "updateProjectStatus",
      projectId,
      to: newStatus
    });
    return [SupabaseServiceError.validation(`Niedozwolone przejście statusu: ${project.status} → ${newStatus}`), null];
  }

  if (newStatus === ProjectStatus.ACTIVE) {
    const [activateErr] = await canActivateProject(contractorId);
    if (activateErr) {
      log.warn("Activation limit reached", {
        contractorId,
        errorCode: activateErr.code,
        operation: "updateProjectStatus",
        projectId
      });
      return [activateErr, null];
    }
  }

  const statusData =
    newStatus === ProjectStatus.ACTIVE
      ? { startedAt: new Date(), status: newStatus }
      : { completedAt: new Date(), status: newStatus };

  const [updateErr] = await updateProject({ data: statusData, id: projectId });
  if (updateErr) {
    log.error("Failed to update project status", {
      contractorId,
      errorCode: updateErr.code,
      operation: "updateProjectStatus",
      projectId
    });
    return [updateErr, null];
  }

  if (newStatus === ProjectStatus.ACTIVE) {
    await emailService.sendProjectActivationEmail({
      clientEmail: project.client.email,
      clientName: project.client.name,
      contractorName: profile.companyName,
      projectName: project.name,
      projectPublicToken: project.publicToken
    });
  }

  log.info("Project status updated", { contractorId, newStatus, projectId });
  return [null, undefined];
}

export async function updateStepCompletion({
  contractorId,
  stepId,
  projectId,
  isCompleted
}: {
  contractorId: string;
  stepId: string;
  projectId: string;
  isCompleted: boolean;
}): Promise<ServiceResult<void>> {
  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) return [roleErr, null];

  const [projectErr, project] = await getContractorProject({ contractorId, projectId });
  if (projectErr) return [projectErr, null];

  if (project.status === ProjectStatus.COMPLETED) {
    return [SupabaseServiceError.validation("Nie można edytować zakończonego projektu"), null];
  }

  const [stepErr] = await updateProjectStepCompletion({ completed: isCompleted, stepId });
  if (stepErr) {
    log.error("Failed to update step completion", {
      contractorId,
      errorCode: stepErr.code,
      operation: "updateStepCompletion",
      stepId
    });
    return [stepErr, null];
  }

  log.info("Step completion updated", { contractorId, isCompleted, projectId, stepId });
  return [null, undefined];
}

export async function softDeleteProject({
  contractorId,
  projectId
}: {
  contractorId: string;
  projectId: string;
}): Promise<ServiceResult<void>> {
  const [roleErr] = await requireRole(contractorId, [Role.CONTRACTOR]);
  if (roleErr) return [roleErr, null];

  const [projectErr, project] = await getContractorProject({ contractorId, projectId });
  if (projectErr) return [projectErr, null];

  if (project.status !== ProjectStatus.DRAFT) {
    return [SupabaseServiceError.validation("Usunąć można tylko projekt w stanie szkicu"), null];
  }

  const [updateErr] = await updateProject({ data: { status: ProjectStatus.DELETED }, id: projectId });
  if (updateErr) {
    log.error("Failed to soft-delete project", {
      contractorId,
      errorCode: updateErr.code,
      operation: "softDeleteProject",
      projectId
    });
    return [updateErr, null];
  }

  log.info("Project soft-deleted", { contractorId, projectId });
  return [null, undefined];
}

export async function getClientProjects({
  userId,
  statuses
}: {
  userId: string;
  statuses: Array<ProjectStatus>;
}): Promise<ServiceResult<Array<ClientProjectListItem>>> {
  log.info("Loading client portal projects", { statuses, userId });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { errorCode: roleErr.code, operation: "getClientProjects", userId });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", { errorCode: clientsErr.code, operation: "getClientProjects", userId });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — returning empty project list", { userId });
    return [null, []];
  }

  const clientIds = clientRecords.map((c) => c.id);
  const [err, projects] = await getProjectListByClientIds({ clientIds, statuses });
  if (err) {
    log.error("Failed to load projects", { errorCode: err.code, operation: "getClientProjects", userId });
    return [err, null];
  }

  log.info("Successfully loaded client portal projects", {
    clientCount: clientRecords.length,
    projectCount: projects.length,
    userId
  });
  return [null, projects];
}

export async function getClientContractorsList({
  userId,
  options
}: {
  userId: string;
  options: ContractorListOptions;
}): Promise<ServiceResult<ContractorListResult>> {
  // The search text may hold a name or an email
  const { search, ...filters } = options;
  log.info("Loading client portal contractors", { userId, ...filters, hasSearch: Boolean(search) });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { errorCode: roleErr.code, operation: "getClientContractorsList", userId });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", {
      errorCode: clientsErr.code,
      operation: "getClientContractorsList",
      userId
    });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — returning empty contractor list", { userId });
    return [
      null,
      {
        items: [],
        pagination: {
          currentPage: options.page,
          hasNextPage: false,
          hasPrevPage: false,
          perPage: options.perPage,
          totalCount: 0,
          totalPages: 1
        }
      }
    ];
  }

  const clientIds = clientRecords.map((c) => c.id);
  const [err, contractors] = await getContractorListByClientIds({ clientIds, options });
  if (err) {
    log.error("Failed to load contractors", { errorCode: err.code, operation: "getClientContractorsList", userId });
    return [err, null];
  }

  log.info("Successfully loaded client portal contractors", { contractorCount: contractors.items.length, userId });
  return [null, contractors];
}

export async function getClientContractor({
  userId,
  contractorId
}: {
  userId: string;
  contractorId: string;
}): Promise<ServiceResult<ClientContractorListItem>> {
  log.info("Loading client portal contractor detail", { contractorId, userId });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { errorCode: roleErr.code, operation: "getClientContractor", userId });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", {
      errorCode: clientsErr.code,
      operation: "getClientContractor",
      userId
    });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — contractor not accessible", { contractorId, userId });
    return [SupabaseServiceError.notFound("Contractor"), null];
  }

  const clientIds = clientRecords.map((c) => c.id);
  const [err, contractor] = await getContractorByClientIdsAndContractorId({ clientIds, contractorId });
  if (err) {
    log.error("Failed to load contractor detail", {
      contractorId,
      errorCode: err.code,
      operation: "getClientContractor",
      userId
    });
    return [err, null];
  }

  log.info("Successfully loaded client portal contractor detail", { contractorId, userId });
  return [null, contractor];
}

export async function getClientProject({
  userId,
  projectId
}: {
  userId: string;
  projectId: string;
}): Promise<ServiceResult<ClientProjectDetail>> {
  log.info("Loading client portal project detail", { projectId, userId });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { errorCode: roleErr.code, operation: "getClientProject", userId });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", { errorCode: clientsErr.code, operation: "getClientProject", userId });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — project not accessible", { projectId, userId });
    return [SupabaseServiceError.notFound("Project"), null];
  }

  const [projectErr, project] = await getProjectById({ projectId });
  if (projectErr) {
    log.error("Project not found", { errorCode: projectErr.code, operation: "getClientProject", projectId, userId });
    return [projectErr, null];
  }

  const clientIds = clientRecords.map((c) => c.id);
  if (!clientIds.includes(project.clientId) || project.status === ProjectStatus.DELETED) {
    const error = SupabaseServiceError.notFound("Project");
    log.warn("Project not accessible for client", { operation: "getClientProject", projectId, userId });
    return [error, null];
  }

  const [contractorErr, contractor] = await getContractorProfile({ contractorId: project.contractorId });
  if (contractorErr) {
    log.error("Failed to load contractor profile", {
      errorCode: contractorErr.code,
      operation: "getClientProject",
      projectId,
      userId
    });
    return [contractorErr, null];
  }

  const steps: Array<ClientProjectStep> = [...project.steps]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((s) => ({
      completedAt: s.completedAt ?? null,
      description: s.description ?? null,
      id: s.id,
      isCompleted: s.isCompleted,
      orderIndex: s.orderIndex,
      title: s.title
    }));

  const totalSteps = steps.length;
  const completedSteps = steps.filter((s) => s.isCompleted).length;

  log.info("Successfully loaded client portal project detail", { completedSteps, projectId, totalSteps, userId });
  return [
    null,
    {
      completedAt: project.completedAt ?? null,
      completedSteps,
      contractorCompanyName: contractor.companyName,
      contractorEmail: contractor.email,
      contractorLogoUrl: contractor.logoUrl ?? null,
      contractorPhone: contractor.phone ?? null,
      createdAt: project.createdAt,
      description: project.description ?? null,
      id: project.id,
      name: project.name,
      startedAt: project.startedAt ?? null,
      status: project.status,
      steps,
      totalSteps,
      updatedAt: project.updatedAt
    }
  ];
}

export async function isProjectActivationAtLimit(contractorId: string): Promise<boolean> {
  const {
    limitations: { projectsPerMonth: max }
  } = await getPlanFeatures();

  if (max === null) return false;

  const periodStart = await getBillingPeriodStart(contractorId);
  const [err, count] = await getProjectCountStartedSince({ contractorId, since: periodStart });

  if (err) return true;

  return (count ?? 0) >= max;
}
