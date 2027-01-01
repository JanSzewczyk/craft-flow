import type { BaseServiceError } from "~/lib/services/errors";

export function mapClientServiceError(error: BaseServiceError): { success: false; error: string } {
  if (error.isPermissionDenied) {
    return { error: "Brak uprawnień", success: false };
  }

  if (error.isFkConstraint) {
    return {
      error:
        "Nie możesz usunąć tego klienta, ponieważ posiada on przypisane projekty. Najpierw usuń lub zarchiwizuj jego projekty.",
      success: false
    };
  }

  if (error.isNotFound) {
    return { error: "Klient nie istnieje", success: false };
  }

  if (error.isAlreadyExists) {
    return { error: "Klient o tym adresie e-mail już istnieje", success: false };
  }

  if (error.isValidation) {
    return { error: "Nie można edytować adresu e-mail zarejestrowanego klienta", success: false };
  }

  return { error: "Wystąpił błąd serwera. Spróbuj ponownie.", success: false };
}
