import "server-only";

import { randomBytes } from "crypto";

import * as React from "react";

import { getLogger } from "@logtape/logtape";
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
import { type ProjectFormData } from "~/features/projects/schemas/project-schema";
import {
  updateProject,
  createProjectByContractorId,
  createProjectSteps,
  updateProjectStepCompletion,
  updateProjectLastClientViewAt
} from "~/features/projects/server/db/mutations";
import {
  getProjectListByClientIds,
  getProjectById,
  getProjectByPublicToken,
  getProjectCountStartedSince,
  getProjectLastClientViewAt,
  getContractorListByClientIds,
  getContractorByClientIdsAndContractorId
} from "~/features/projects/server/db/queries";
import { type Project } from "~/features/projects/server/db/schema";
import { canActivateProject } from "~/features/projects/server/permissions";
import { emailService } from "~/features/projects/server/services/email.service";
import {
  type ClientContractorListItem,
  type ContractorListOptions,
  type ContractorListResult
} from "~/features/projects/types/contractor";
import {
  type ProjectRow,
  ProjectStatus,
  type ClientProjectListItem,
  type ClientProjectDetail,
  type ClientProjectStep,
  type PublicProjectView
} from "~/features/projects/types/project";
import { getTemplateById } from "~/features/templates/server/db/queries";
import { type ServiceResult } from "~/lib/services/errors";
import { withTransaction } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

const log = getLogger(["app", "projects", "service"]);

export type {
  ClientProjectListItem,
  ClientProjectDetail,
  ClientProjectStep,
  PublicProjectView,
  ClientContractorListItem,
  ContractorListOptions,
  ContractorListResult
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
      projectId: project.id,
      contractorId,
      errorCode: profileErr.code
    });
    return [profileErr, null];
  }

  const view: PublicProjectView = {
    id: project.id,
    client: {
      id: project.clientId,
      name: project.client.name,
      email: project.client.email
    },
    name: project.name,
    status: project.status as Extract<ProjectStatus, "ACTIVE" | "COMPLETED">,
    clientName: project.client.name,
    steps: project.steps.map((step) => ({
      id: step.id,
      title: step.title,
      description: step.description,
      isCompleted: step.isCompleted,
      completedAt: step.completedAt,
      createdAt: step.createdAt,
      orderIndex: step.orderIndex
    })),
    contractor: {
      companyName: profile.companyName,
      brandColor: hasBranding ? profile.brandColor : null,
      logoUrl: hasBranding ? profile.logoUrl : null
    }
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
    log.error("Failed to track client view", { projectId, operation: "trackClientView", errorCode: updateErr.code });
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
    log.error("Failed to fetch project", { contractorId, projectId, errorCode: projectError.code });
    return [projectError, null];
  }

  if (project.contractorId !== contractorId) {
    log.warn("Ownership check failed: project belongs to another contractor", {
      contractorId,
      projectId,
      operation: "getProjectDetail"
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
    log.warn("Role check failed", { contractorId, operation: "createProject", errorCode: roleErr.code });
    return [roleErr, null];
  }

  let clientId: string;

  if (formData.client.mode === "existing") {
    const [clientErr] = await getContractorClient({ clientId: formData.client.clientId, contractorId });
    if (clientErr) {
      log.error("Failed to fetch client", {
        contractorId,
        operation: "createProject",
        clientId: formData.client.clientId,
        errorCode: clientErr.code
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
        operation: "createProject",
        errorCode: err.code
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
      data: { name, email, phone }
    });
    if (createClientErr) {
      log.error("Failed to create new client", {
        contractorId,
        operation: "createProject",
        errorCode: createClientErr.code
      });
      return [createClientErr, null];
    }

    clientId = newClient.id;
  }

  const [templateErr, template] = await getTemplateById({ templateId: formData.templateId });
  if (templateErr) {
    log.error("Failed to fetch template", {
      contractorId,
      operation: "createProject",
      templateId: formData.templateId,
      errorCode: templateErr.code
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
          name: formData.name,
          description: formData.description,
          publicToken,
          status: ProjectStatus.DRAFT
        },
        dbClient: tx
      });
      if (projectErr) throw projectErr;

      if (template.steps.length > 0) {
        const [stepsErr] = await createProjectSteps({
          projectId: createdProject.id,
          steps: template.steps.map((s) => ({ title: s.title, description: s.description, orderIndex: s.orderIndex })),
          dbClient: tx
        });
        if (stepsErr) throw stepsErr;
      }

      return createdProject;
    });

    log.info("Project created successfully", { contractorId, projectId: project.id });
    return [null, project];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Project");
    log.error("Failed to create project", { contractorId, operation: "createProject", errorCode: serviceError.code });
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
      operation: "updateProjectStatus",
      projectId,
      from: project.status,
      to: newStatus
    });
    return [SupabaseServiceError.validation(`Niedozwolone przejście statusu: ${project.status} → ${newStatus}`), null];
  }

  if (newStatus === ProjectStatus.ACTIVE) {
    const [activateErr] = await canActivateProject(contractorId);
    if (activateErr) {
      log.warn("Activation limit reached", {
        contractorId,
        operation: "updateProjectStatus",
        projectId,
        errorCode: activateErr.code
      });
      return [activateErr, null];
    }
  }

  const statusData =
    newStatus === ProjectStatus.ACTIVE
      ? { status: newStatus, startedAt: new Date() }
      : { status: newStatus, completedAt: new Date() };

  const [updateErr] = await updateProject({ id: projectId, data: statusData });
  if (updateErr) {
    log.error("Failed to update project status", {
      contractorId,
      operation: "updateProjectStatus",
      projectId,
      errorCode: updateErr.code
    });
    return [updateErr, null];
  }

  if (newStatus === ProjectStatus.ACTIVE) {
    await emailService.sendProjectActivationEmail({
      contractorName: profile.companyName,
      clientEmail: project.client.email,
      clientName: project.client.name,
      projectName: project.name,
      projectPublicToken: project.publicToken
    });
  }

  log.info("Project status updated", { contractorId, projectId, newStatus });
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

  const [stepErr] = await updateProjectStepCompletion({ stepId, completed: isCompleted });
  if (stepErr) {
    log.error("Failed to update step completion", {
      contractorId,
      operation: "updateStepCompletion",
      stepId,
      errorCode: stepErr.code
    });
    return [stepErr, null];
  }

  log.info("Step completion updated", { contractorId, projectId, stepId, isCompleted });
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

  const [updateErr] = await updateProject({ id: projectId, data: { status: ProjectStatus.DELETED } });
  if (updateErr) {
    log.error("Failed to soft-delete project", {
      contractorId,
      operation: "softDeleteProject",
      projectId,
      errorCode: updateErr.code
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
  log.info("Loading client portal projects", { userId, statuses });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { userId, operation: "getClientProjects", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", { userId, operation: "getClientProjects", errorCode: clientsErr.code });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — returning empty project list", { userId });
    return [null, []];
  }

  const clientIds = clientRecords.map((c) => c.id);
  const [err, projects] = await getProjectListByClientIds({ clientIds, statuses });
  if (err) {
    log.error("Failed to load projects", { userId, operation: "getClientProjects", errorCode: err.code });
    return [err, null];
  }

  log.info("Successfully loaded client portal projects", {
    userId,
    clientCount: clientRecords.length,
    projectCount: projects.length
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
    log.warn("Role check failed", { userId, operation: "getClientContractorsList", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", {
      userId,
      operation: "getClientContractorsList",
      errorCode: clientsErr.code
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
          totalCount: 0,
          totalPages: 1,
          currentPage: options.page,
          perPage: options.perPage,
          hasNextPage: false,
          hasPrevPage: false
        }
      }
    ];
  }

  const clientIds = clientRecords.map((c) => c.id);
  const [err, contractors] = await getContractorListByClientIds({ clientIds, options });
  if (err) {
    log.error("Failed to load contractors", { userId, operation: "getClientContractorsList", errorCode: err.code });
    return [err, null];
  }

  log.info("Successfully loaded client portal contractors", { userId, contractorCount: contractors.items.length });
  return [null, contractors];
}

export async function getClientContractor({
  userId,
  contractorId
}: {
  userId: string;
  contractorId: string;
}): Promise<ServiceResult<ClientContractorListItem>> {
  log.info("Loading client portal contractor detail", { userId, contractorId });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { userId, operation: "getClientContractor", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", {
      userId,
      operation: "getClientContractor",
      errorCode: clientsErr.code
    });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — contractor not accessible", { userId, contractorId });
    return [SupabaseServiceError.notFound("Contractor"), null];
  }

  const clientIds = clientRecords.map((c) => c.id);
  const [err, contractor] = await getContractorByClientIdsAndContractorId({ clientIds, contractorId });
  if (err) {
    log.error("Failed to load contractor detail", {
      userId,
      contractorId,
      operation: "getClientContractor",
      errorCode: err.code
    });
    return [err, null];
  }

  log.info("Successfully loaded client portal contractor detail", { userId, contractorId });
  return [null, contractor];
}

export async function getClientProject({
  userId,
  projectId
}: {
  userId: string;
  projectId: string;
}): Promise<ServiceResult<ClientProjectDetail>> {
  log.info("Loading client portal project detail", { userId, projectId });

  const [roleErr] = await requireRole(userId, [Role.CLIENT]);
  if (roleErr) {
    log.warn("Role check failed", { userId, operation: "getClientProject", errorCode: roleErr.code });
    return [roleErr, null];
  }

  const [clientsErr, clientRecords] = await getClientsForClerkUser(userId);
  if (clientsErr) {
    log.error("Failed to fetch client records", { userId, operation: "getClientProject", errorCode: clientsErr.code });
    return [clientsErr, null];
  }

  if (clientRecords.length === 0) {
    log.info("No client records found — project not accessible", { userId, projectId });
    return [SupabaseServiceError.notFound("Project"), null];
  }

  const [projectErr, project] = await getProjectById({ projectId });
  if (projectErr) {
    log.error("Project not found", { userId, projectId, operation: "getClientProject", errorCode: projectErr.code });
    return [projectErr, null];
  }

  const clientIds = clientRecords.map((c) => c.id);
  if (!clientIds.includes(project.clientId) || project.status === ProjectStatus.DELETED) {
    const error = SupabaseServiceError.notFound("Project");
    log.warn("Project not accessible for client", { userId, projectId, operation: "getClientProject" });
    return [error, null];
  }

  const [contractorErr, contractor] = await getContractorProfile({ contractorId: project.contractorId });
  if (contractorErr) {
    log.error("Failed to load contractor profile", {
      userId,
      projectId,
      operation: "getClientProject",
      errorCode: contractorErr.code
    });
    return [contractorErr, null];
  }

  const steps: Array<ClientProjectStep> = [...project.steps]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description ?? null,
      isCompleted: s.isCompleted,
      completedAt: s.completedAt ?? null,
      orderIndex: s.orderIndex
    }));

  const totalSteps = steps.length;
  const completedSteps = steps.filter((s) => s.isCompleted).length;

  log.info("Successfully loaded client portal project detail", { userId, projectId, totalSteps, completedSteps });
  return [
    null,
    {
      id: project.id,
      name: project.name,
      description: project.description ?? null,
      status: project.status,
      totalSteps,
      completedSteps,
      startedAt: project.startedAt ?? null,
      completedAt: project.completedAt ?? null,
      updatedAt: project.updatedAt,
      createdAt: project.createdAt,
      contractorCompanyName: contractor.companyName,
      contractorEmail: contractor.email,
      contractorPhone: contractor.phone ?? null,
      contractorLogoUrl: contractor.logoUrl ?? null,
      steps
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
