import { getLogger } from "@logtape/logtape";
import { and, eq } from "drizzle-orm";
import { type DbClient, db } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { type EmailTemplate, type EmailTemplateType, emailTemplates } from "./schema";

const log = getLogger(["app", "email-templates", "db"]);
const RESOURCE_NAME = "EmailTemplate";

export async function getEmailTemplatesByContractor({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Array<EmailTemplate>>> {
  try {
    const rows = await dbClient.select().from(emailTemplates).where(eq(emailTemplates.contractorId, contractorId));
    return [null, rows];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get email templates", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function getEmailTemplateByType({
  contractorId,
  type,
  dbClient = db
}: {
  contractorId: string;
  type: EmailTemplateType;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<EmailTemplate>> {
  try {
    const rows = await dbClient
      .select()
      .from(emailTemplates)
      .where(and(eq(emailTemplates.contractorId, contractorId), eq(emailTemplates.type, type)));
    const row = rows[0];

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Email template not found", { contractorId, errorCode: error.code, type });
      return [error, null];
    }

    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get email template", { contractorId, errorCode: serviceError.code, type });
    return [serviceError, null];
  }
}
