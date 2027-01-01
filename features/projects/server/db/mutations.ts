import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { type ProjectRow, type ProjectStep } from "~/features/projects/types/project";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { projectSteps, projects } from "./schema";

const log = getLogger(["app", "projects", "db"]);

type ProjectInput = Pick<ProjectRow, "clientId" | "name" | "publicToken" | "status" | "description">;

export async function createProjectByContractorId({
  contractorId,
  data,
  dbClient = db
}: {
  contractorId: string;
  data: ProjectInput;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectRow>> {
  try {
    const [row] = await dbClient
      .insert(projects)
      .values({ contractorId, ...data })
      .returning();

    if (!row) {
      const error = SupabaseServiceError.unknown("Failed to create project — no row returned");
      log.error("Insert returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Created project", { contractorId, projectId: row.id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Project");
    log.error("Failed to create project", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateProject({
  id,
  data,
  dbClient = db
}: {
  id: string;
  data: Partial<Pick<ProjectRow, "name" | "status" | "startedAt" | "completedAt">>;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectRow>> {
  try {
    const [row] = await dbClient
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.notFound("Project");
      log.error("Update returned no rows", { id, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated project", { id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Project");
    log.error("Failed to update project", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function deleteProject({
  id,
  dbClient = db
}: {
  id: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectRow>> {
  try {
    const [row] = await dbClient.delete(projects).where(eq(projects.id, id)).returning();

    if (!row) {
      const error = SupabaseServiceError.notFound("Project");
      log.error("Delete returned no rows", { id, errorCode: error.code });
      return [error, null];
    }

    log.info("Deleted project", { id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Project");
    log.error("Failed to delete project", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function createProjectStep({
  data,
  dbClient = db
}: {
  data: Pick<ProjectStep, "projectId" | "title" | "description" | "orderIndex">;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectStep>> {
  try {
    const [row] = await dbClient.insert(projectSteps).values(data).returning();

    if (!row) {
      const error = SupabaseServiceError.unknown("Failed to create project step — no row returned");
      log.error("Insert returned no rows", { projectId: data.projectId, errorCode: error.code });
      return [error, null];
    }

    log.info("Created project step", { projectId: data.projectId, stepId: row.id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "ProjectStep");
    log.error("Failed to create project step", { projectId: data.projectId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateProjectStepCompletion({
  stepId,
  completed,
  dbClient = db
}: {
  stepId: string;
  completed: boolean;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectStep>> {
  try {
    const [row] = await dbClient
      .update(projectSteps)
      .set({
        isCompleted: completed,
        completedAt: completed ? new Date() : null,
        updatedAt: new Date()
      })
      .where(eq(projectSteps.id, stepId))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.notFound("ProjectStep");
      log.error("Update returned no rows", { stepId, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated project step completion", { stepId, completed });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "ProjectStep");
    log.error("Failed to update project step completion", { stepId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function reorderProjectSteps({
  projectId,
  steps,
  dbClient = db
}: {
  projectId: string;
  steps: { id: string; orderIndex: number }[];
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectStep[]>> {
  try {
    const updated = await dbClient.transaction(async (tx) => {
      const rows: ProjectStep[] = [];
      for (const step of steps) {
        const [row] = await tx
          .update(projectSteps)
          .set({ orderIndex: step.orderIndex, updatedAt: new Date() })
          .where(eq(projectSteps.id, step.id))
          .returning();
        if (row) rows.push(row);
      }
      return rows;
    });

    log.info("Reordered project steps", { projectId, count: updated.length });
    return [null, updated];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "ProjectStep");
    log.error("Failed to reorder project steps", { projectId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateProjectLastClientViewAt({
  id,
  dbClient = db
}: {
  id: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<void>> {
  try {
    await dbClient.update(projects).set({ lastClientViewAt: new Date() }).where(eq(projects.id, id));
    log.info("Updated project lastClientViewAt", { id });
    return [null, undefined];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "Project");
    log.error("Failed to update project lastClientViewAt", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function createProjectSteps({
  projectId,
  steps,
  dbClient = db
}: {
  projectId: string;
  steps: Array<Pick<ProjectStep, "title" | "description" | "orderIndex">>;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ProjectStep[]>> {
  try {
    const rows = await dbClient
      .insert(projectSteps)
      .values(steps.map((s) => ({ projectId, title: s.title, description: s.description, orderIndex: s.orderIndex })))
      .returning();

    log.info("Created project steps", { projectId, stepCount: rows.length });
    return [null, rows];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "ProjectStep");
    log.error("Failed to create project steps", { projectId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
