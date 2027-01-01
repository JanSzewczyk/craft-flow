import { eq } from "drizzle-orm";

import { getLogger } from "@logtape/logtape";
import { db, type DbClient } from "~/lib/supabase/db";
import { categorizeSupabaseError, SupabaseServiceError, type SupabaseServiceResult } from "~/lib/supabase/errors";

import { addresses, type Address } from "../schema";

const log = getLogger(["app", "shared", "db"]);
const RESOURCE_NAME = "Address";

export type AddressData = Pick<Address, "street" | "postalCode" | "city" | "country" | "additionalInfo">;

export async function insertAddress({
  data,
  dbClient = db
}: {
  data: AddressData;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Address>> {
  try {
    const rows = await dbClient
      .insert(addresses)
      .values({ ...data, updatedAt: new Date() })
      .returning();

    const row = rows[0];
    if (!row) {
      const error = SupabaseServiceError.unknown(`Failed to insert ${RESOURCE_NAME} — no row returned`);
      log.error("Insert returned no rows", { errorCode: error.code });
      return [error, null];
    }

    log.info("Inserted address", { addressId: row.id });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to insert address", { errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function updateAddress({
  addressId,
  data,
  dbClient = db
}: {
  addressId: string;
  data: AddressData;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<Address>> {
  try {
    const [row] = await dbClient
      .update(addresses)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(addresses.id, addressId))
      .returning();

    if (!row) {
      const error = SupabaseServiceError.notFound(RESOURCE_NAME);
      log.error("Update returned no rows", { addressId, errorCode: error.code });
      return [error, null];
    }

    log.info("Updated address", { addressId });
    return [null, row];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to update address", { addressId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}

export async function deleteAddress({
  addressId,
  dbClient = db
}: {
  addressId: string;
  dbClient?: DbClient;
}): Promise<SupabaseServiceResult<void>> {
  try {
    await dbClient.delete(addresses).where(eq(addresses.id, addressId));
    log.info("Deleted address", { addressId });
    return [null, undefined];
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, RESOURCE_NAME);
    log.error("Failed to delete address", { addressId, errorCode: serviceError.code });
    return [serviceError, null];
  }
}
