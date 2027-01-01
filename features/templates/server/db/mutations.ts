import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { templates, type Template } from "./schema";

const log = getLogger(["app", "templates", "db"]);
const RESOURCE_NAME = "Template";

export async function createTemplate({
  contractorId,
  createTemplateData,
  dbClient = db
}: {
  contractorId: string;
  createTemplateData: Pick<Template, "name" | "description" | "steps">;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Template>> {
  try {
    const [template] = await dbClient
      .insert(templates)
      .values({
        contractorId,
        name: createTemplateData.name,
        description: createTemplateData.description,
        steps: createTemplateData.steps
      })
      .returning();

    if (!template) {
      const error = SupabaseServiceError.unknown("Failed to insert template — no row returned");
      log.error("Insert returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Created template", { contractorId, templateId: template.id });
    return [null, template];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to create template", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateTemplate({
  id,
  updateInput,
  dbClient = db
}: {
  id: string;
  updateInput: Pick<Template, "name" | "description" | "steps">;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Template>> {
  try {
    const [row] = await dbClient
      .update(templates)
      .set({
        name: updateInput.name,
        description: updateInput.description,
        steps: updateInput.steps,
        updatedAt: new Date()
      })
      .where(eq(templates.id, id))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Update returned no rows", { id, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated template", { id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to update template", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function deleteTemplate({
  id,
  dbClient = db
}: {
  id: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Template>> {
  try {
    const [row] = await dbClient.delete(templates).where(eq(templates.id, id)).returning();

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Delete returned no rows", { id, errorCode: error.code });
      return [error, null];
    }

    log.info("Deleted template", { id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to delete template", { id, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
