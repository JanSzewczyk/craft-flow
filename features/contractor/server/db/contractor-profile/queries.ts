import * as React from "react";

import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { type ContractorProfile, contractorProfile } from "./schema";

const log = getLogger(["app", "contractor", "db"]);
const RESOURCE_NAME = "ContractorProfile";

export const getContractorProfile = React.cache(async function ({
  contractorId,
  dbClient = db
}: {
  contractorId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<ContractorProfile>> {
  try {
    const row = await dbClient.query.contractorProfile.findFirst({
      where: eq(contractorProfile.id, contractorId),
      with: { address: true }
    });

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Contractor profile not found", { contractorId, errorCode: error.code });
      return [error, null];
    }

    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to get contractor profile", { contractorId, errorCode: serviceError.code });
    return [serviceError, null];
  }
});
