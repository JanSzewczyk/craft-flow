import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { contractorProfile, type ContractorProfileRow } from "./schema";

const log = getLogger(["app", "contractor", "db"]);
const RESOURCE_NAME = "ContractorProfile";

type UpsertData = Pick<ContractorProfileRow, "companyName" | "industry" | "email" | "phone" | "nip" | "regon"> &
  Partial<Pick<ContractorProfileRow, "brandColor" | "logoUrl" | "addressId">>;

export async function upsertContractorProfile({
  contractorId,
  data,
  dbClient = db
}: {
  contractorId: string;
  data: UpsertData;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ContractorProfileRow>> {
  try {
    const rows = await dbClient
      .insert(contractorProfile)
      .values({ id: contractorId, ...data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: contractorProfile.id,
        set: { ...data, updatedAt: new Date() }
      })
      .returning();

    const row = rows[0];
    if (!row) {
      const error = SupabaseServiceError.unknown(`Failed to upsert ${RESOURCE_NAME} — no row returned`);
      log.error("Upsert returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Upserted contractor profile", { contractorId });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to upsert contractor profile", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateContractorProfile({
  contractorId,
  data,
  dbClient = db
}: {
  contractorId: string;
  data: Partial<UpsertData>;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ContractorProfileRow>> {
  try {
    const [row] = await dbClient
      .update(contractorProfile)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(contractorProfile.id, contractorId))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Update returned no rows", { contractorId, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated contractor profile", { contractorId });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to update contractor profile", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
