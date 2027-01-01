import type { BaseServiceError } from "~/lib/services/errors";

export function mapCompanyServiceError(error: BaseServiceError): { success: false; error: string } {
  if (error.isPermissionDenied) return { error: "Brak uprawnień", success: false };
  else if (error.isNotFound) return { error: "Profil firmy nie istnieje", success: false };
  return { error: "Wystąpił błąd serwera. Spróbuj ponownie.", success: false };
}
