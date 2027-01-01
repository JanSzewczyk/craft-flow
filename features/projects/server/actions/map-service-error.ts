import type { BaseServiceError } from "~/lib/services/errors";

export function mapProjectServiceError(error: BaseServiceError): { success: false; error: string } {
  if (error.isPermissionDenied) {
    return { error: "Brak uprawnień do wykonania tej operacji", success: false };
  }

  if (error.isNotFound) {
    return { error: "Nie znaleziono wymaganego zasobu", success: false };
  }

  if (error.isAlreadyExists) {
    return { error: "Klient o tym adresie e-mail już istnieje", success: false };
  }

  if (error.isValidation) {
    return { error: "Dane są nieprawidłowe", success: false };
  }

  if (error.isLimitExceeded) {
    return { error: "Przekroczono limit projektów dla aktualnego planu", success: false };
  }

  return { error: "Wystąpił błąd serwera. Spróbuj ponownie.", success: false };
}
