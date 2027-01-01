import { getLogger } from "@logtape/logtape";
import * as React from "react";
import { Role } from "~/features/auth/constants/roles";
import { requireRole } from "~/features/auth/server/api/require-role";
import type { CompanyDetailsFormData } from "~/features/contractor/schemas";
import { updateContractorProfile } from "~/features/contractor/server/db/contractor-profile/mutations";
import { getContractorProfile } from "~/features/contractor/server/db/contractor-profile/queries";
import type { ContractorProfile } from "~/features/contractor/server/db/contractor-profile/schema";
import { deleteAddress, insertAddress, updateAddress } from "~/features/shared/server/db/addresses";
import type { ServiceResult } from "~/lib/services/errors";
import { withTransaction } from "~/lib/supabase/db";
import { categorizeSupabaseError } from "~/lib/supabase/errors";

const log = getLogger(["app", "company-profile", "service"]);

// ---------------------------------------------------------------------------
// Read (cached)
// ---------------------------------------------------------------------------

export type CompanyProfile = Pick<
  ContractorProfile,
  "companyName" | "industry" | "phone" | "nip" | "regon" | "email" | "address"
>;

export const getCompanyProfile = React.cache(async function (userId: string): Promise<ServiceResult<CompanyProfile>> {
  log.info("Loading company profile data", { userId });

  const [profileErr, profile] = await getContractorProfile({ contractorId: userId });
  if (profileErr) {
    log.error("Failed to load contractor profile", { errorCode: profileErr.code, userId });
    return [profileErr, null];
  }

  return [
    null,
    {
      address: profile.address,
      companyName: profile.companyName,
      email: profile.email,
      industry: profile.industry,
      nip: profile.nip,
      phone: profile.phone,
      regon: profile.regon
    }
  ];
});

// ---------------------------------------------------------------------------
// Mutation
// ---------------------------------------------------------------------------

export async function updateCompanyProfile(
  userId: string,
  data: CompanyDetailsFormData
): Promise<ServiceResult<CompanyProfile>> {
  log.info("Updating company profile", { userId });

  const [roleErr] = await requireRole(userId, [Role.CONTRACTOR]);
  if (roleErr) {
    log.warn("Role check failed", { errorCode: roleErr.code, operation: "updateCompanyProfile", userId });
    return [roleErr, null];
  }

  const [profileErr, profile] = await getContractorProfile({ contractorId: userId });
  if (profileErr) {
    log.error("Profile not found", { errorCode: profileErr.code, operation: "updateCompanyProfile", userId });
    return [profileErr, null];
  }

  const profileFields = {
    companyName: data.companyName,
    email: data.email,
    industry: data.industry,
    nip: data.nip,
    phone: data.phone,
    regon: data.regon
  };
  const { address } = data;
  const existingAddressId = profile.addressId;

  try {
    await withTransaction(async (tx) => {
      if (address === null) {
        // Case 1: remove address (or no address before and after)
        const [profErr] = await updateContractorProfile({
          contractorId: userId,
          data: { ...profileFields, addressId: null },
          dbClient: tx
        });
        if (profErr) throw profErr;

        if (existingAddressId) {
          const [delErr] = await deleteAddress({ addressId: existingAddressId, dbClient: tx });
          if (delErr) throw delErr;
        }
      } else if (!existingAddressId) {
        // Case 2: create new address
        const [addrErr, addr] = await insertAddress({ data: address, dbClient: tx });
        if (addrErr) throw addrErr;

        const [profErr] = await updateContractorProfile({
          contractorId: userId,
          data: { ...profileFields, addressId: addr.id },
          dbClient: tx
        });
        if (profErr) throw profErr;
      } else {
        // Case 3: update existing address
        const [addrErr] = await updateAddress({ addressId: existingAddressId, data: address, dbClient: tx });
        if (addrErr) throw addrErr;

        const [profErr] = await updateContractorProfile({
          contractorId: userId,
          data: profileFields,
          dbClient: tx
        });
        if (profErr) throw profErr;
      }
    });
  } catch (error) {
    const serviceError = categorizeSupabaseError(error, "CompanyProfile");
    log.error("Transaction failed", { errorCode: serviceError.code, operation: "updateCompanyProfile", userId });
    return [serviceError, null];
  }

  const [fetchErr, updated] = await getContractorProfile({ contractorId: userId });
  if (fetchErr) {
    log.error("Re-fetch after update failed", { errorCode: fetchErr.code, operation: "updateCompanyProfile", userId });
    return [fetchErr, null];
  }

  log.info("Company profile updated successfully", { userId });
  return [
    null,
    {
      address: updated.address,
      companyName: updated.companyName,
      email: updated.email,
      industry: updated.industry,
      nip: updated.nip,
      phone: updated.phone,
      regon: updated.regon
    }
  ];
}
