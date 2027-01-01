import type { BaseServiceError } from "~/lib/services/errors";

export function mapTemplateServiceError(error: BaseServiceError): { success: false; error: string } {
  if (error.isPermissionDenied) {
    return { error: "Brak uprawnień", success: false };
  }

  if (error.isLimitExceeded) {
    return {
      error: `Osiągnięto limit ${error.meta["max"]} szablonów. Zwiększ plan, aby dodać więcej.`,
      success: false
    };
  }

  if (error.isNotFound) {
    return { error: "Szablon nie istnieje", success: false };
  }

  return { error: "Wystąpił błąd serwera. Spróbuj ponownie.", success: false };
}
