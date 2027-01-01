/**
 * Clerk service error handling
 * Implements ServiceError contract for Clerk API errors
 */

import { isClerkAPIResponseError, isNetworkError } from "@clerk/shared/error";
import { getLogger } from "@logtape/logtape";
import { BaseServiceError, type ServiceErrorOptions, type ServiceResult } from "~/lib/services/errors";

const log = getLogger(["app", "clerk"]);

/**
 * Service error contract for Clerk operations
 */
export class ClerkServiceError extends BaseServiceError {
  readonly _tag = "ClerkServiceError" as const;

  constructor(options: ServiceErrorOptions) {
    super("ClerkServiceError", options);
  }

  // Static factory methods following ServiceError contract

  static notFound(resourceName: string): ClerkServiceError {
    return new ClerkServiceError({
      code: "not_found",
      isNotFound: true,
      isRetryable: false,
      message: `${resourceName} not found`
    });
  }

  static alreadyExists(resourceName: string): ClerkServiceError {
    return new ClerkServiceError({
      code: "already_exists",
      isAlreadyExists: true,
      isRetryable: false,
      message: `${resourceName} already exists`
    });
  }

  static validation(message: string): ClerkServiceError {
    return new ClerkServiceError({
      code: "validation",
      isRetryable: false,
      message
    });
  }

  static permissionDenied(resourceName?: string): ClerkServiceError {
    return new ClerkServiceError({
      code: "permission_denied",
      isPermissionDenied: true,
      isRetryable: false,
      message: resourceName ? `Permission denied for ${resourceName}` : "Permission denied"
    });
  }

  static unauthorized(): ClerkServiceError {
    return new ClerkServiceError({
      code: "unauthorized",
      isPermissionDenied: true,
      isRetryable: false,
      message: "Unauthorized access"
    });
  }

  static rateLimit(): ClerkServiceError {
    return new ClerkServiceError({
      code: "rate_limit",
      isRetryable: true,
      message: "Rate limit exceeded"
    });
  }

  static network(message: string = "Network error"): ClerkServiceError {
    return new ClerkServiceError({
      code: "network",
      isRetryable: true,
      message
    });
  }

  static unknown(message: string = "An unexpected error occurred"): ClerkServiceError {
    return new ClerkServiceError({
      code: "unknown",
      isRetryable: false,
      message
    });
  }

  static fromClerkError(error: unknown, resourceName?: string): ClerkServiceError {
    if (isClerkAPIResponseError(error)) {
      // Codes only: Clerk's messages and error details can quote an email or a phone number
      log.error("Clerk API error", {
        clerkTraceId: error.clerkTraceId,
        errorCodes: error.errors.map(({ code }) => code),
        resourceName,
        statusCode: error.status
      });

      if (error.status === 404) {
        return new ClerkServiceError({
          cause: error,
          code: "not_found",
          isNotFound: true,
          isRetryable: false,
          message: error.errors[0]?.message || `${resourceName || "Resource"} not found`
        });
      }

      if (error.status === 409) {
        return new ClerkServiceError({
          cause: error,
          code: "already_exists",
          isAlreadyExists: true,
          isRetryable: false,
          message: error.errors[0]?.message || `${resourceName || "Resource"} already exists`
        });
      }

      if (error.status === 401 || error.status === 403) {
        return new ClerkServiceError({
          cause: error,
          code: error.status === 401 ? "unauthorized" : "permission_denied",
          isPermissionDenied: true,
          isRetryable: false,
          message: error.errors[0]?.message || "Permission denied"
        });
      }

      if (error.status === 429) {
        return new ClerkServiceError({
          cause: error,
          code: "rate_limit",
          isRetryable: true,
          message: error.errors[0]?.message || "Rate limit exceeded"
        });
      }

      // 4xx errors (client errors)
      if (error.status >= 400 && error.status < 500) {
        return new ClerkServiceError({
          cause: error,
          code: "validation",
          isRetryable: false,
          message: error.errors[0]?.message || "Invalid request"
        });
      }

      // 5xx errors (server errors) - retryable
      if (error.status >= 500) {
        return new ClerkServiceError({
          cause: error,
          code: "server_error",
          isRetryable: true,
          message: error.errors[0]?.message || "Server error"
        });
      }
    }

    // An API error with an unexpected status falls through; it is already logged above
    if (!isClerkAPIResponseError(error)) {
      log.error("Clerk request failed", { error, resourceName });
    }

    // Check for network errors
    if (error instanceof Error && isNetworkError(error)) {
      return new ClerkServiceError({
        cause: error,
        code: "network",
        isRetryable: true,
        message: error.message
      });
    }

    // Unknown error
    return new ClerkServiceError({
      cause: error,
      code: "unknown",
      isRetryable: false,
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}

/**
 * Type guard for ClerkServiceError
 */
export function isClerkServiceError(error: unknown): error is ClerkServiceError {
  return error instanceof ClerkServiceError;
}

/**
 * Categorize Clerk error and return ClerkServiceError
 * This is the main entry point for error categorization
 */
export function categorizeClerkError(error: unknown, resourceName?: string): ClerkServiceError {
  if (isClerkServiceError(error)) {
    return error;
  }

  return ClerkServiceError.fromClerkError(error, resourceName);
}

/**
 * Tuple type for Clerk service layer operations
 */
export type ClerkServiceResult<T> = ServiceResult<T, ClerkServiceError>;
