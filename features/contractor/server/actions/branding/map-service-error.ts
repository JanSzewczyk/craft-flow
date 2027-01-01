import type { BaseServiceError } from "~/lib/services/errors";

export function mapBrandingServiceError(error: BaseServiceError): { success: false; error: string } {
  if (error.isPermissionDenied) {
    return { error: "Branding wymaga planu Standard lub wyższego", success: false };
  }

  if (error.isNotFound) {
    return { error: "Profil nie istnieje", success: false };
  }

  return { error: "Wystąpił błąd serwera. Spróbuj ponownie.", success: false };
}
