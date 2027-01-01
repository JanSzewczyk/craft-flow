/**
 * Supabase service error handling
 * Implements ServiceError contract for Supabase/Postgres errors
 */

import { getLogger } from "@logtape/logtape";
import { BaseServiceError, type ServiceErrorOptions, type ServiceResult } from "~/lib/services/errors";

const log = getLogger(["app", "supabase"]);

const STACK_FRAME = /^\s+at .*(?::\d+:\d+\)?|\(native\)|\(<anonymous>\))$/;

/**
 * A copy of a database error that is safe to log: Drizzle puts the SQL and its parameters in the message, the
 * driver keeps row values in `detail`, and Postgres quotes a rejected value in the message.
 */
function toLoggableError(error: unknown): Error | undefined {
  if (!(error instanceof Error)) return undefined;

  const isQueryError = "query" in error && "params" in error;
  const source = isQueryError && error.cause instanceof Error ? error.cause : error;
  const { code, constraint_name, table_name } = source as Error & Record<string, unknown>;
  const message =
    isQueryError && source === error
      ? "Failed query"
      : source.message.replace(/(: |value )"[\s\S]*"/, '$1"[redacted]"');

  const safe = new Error(message);
  safe.name = source.name;
  // The outer error's frames point at the calling query; the message lines above them are dropped
  const frames = (error.stack ?? "").split("\n").filter((line) => STACK_FRAME.test(line));
  safe.stack = [`${source.name}: ${message}`, ...frames].join("\n");

  return Object.assign(safe, { code, constraint: constraint_name, table: table_name });
}

/**
 * Service error contract for Supabase operations
 */
export class SupabaseServiceError extends BaseServiceError {
  readonly _tag = "SupabaseServiceError" as const;

  constructor(options: ServiceErrorOptions) {
    super("SupabaseServiceError", options);
  }

  // Static factory methods following ServiceError contract

  static notFound(resourceName: string): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "not_found",
      isNotFound: true,
      isRetryable: false,
      message: `${resourceName} not found`
    });
  }

  static alreadyExists(resourceName: string): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "already_exists",
      isAlreadyExists: true,
      isRetryable: false,
      message: `${resourceName} already exists`
    });
  }

  static validation(message: string): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "validation",
      isRetryable: false,
      isValidation: true,
      message
    });
  }

  static unknown(message: string = "An unexpected error occurred"): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "unknown",
      isRetryable: false,
      message
    });
  }

  static limitExceeded(max: number): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "limit_exceeded",
      isLimitExceeded: true,
      isRetryable: false,
      message: `Resource limit of ${max} exceeded`,
      meta: { max }
    });
  }

  static unauthorized(): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "unauthorized",
      isPermissionDenied: true,
      isRetryable: false,
      message: "Access denied to this resource"
    });
  }

  static connection(message: string = "Database connection error"): SupabaseServiceError {
    return new SupabaseServiceError({
      code: "connection",
      isRetryable: true,
      message
    });
  }

  static fromPostgresError(error: unknown, resourceName: string = "Resource"): SupabaseServiceError {
    if (error && typeof error === "object" && "code" in error) {
      const pgError = error as { code: string; message?: string };
      const pgCode = pgError.code;

      log.error("Postgres error", { error: toLoggableError(error), pgCode, resourceName });

      // 23505 - unique_violation → alreadyExists
      if (pgCode === "23505") {
        return new SupabaseServiceError({
          cause: error,
          code: "already_exists",
          isAlreadyExists: true,
          isRetryable: false,
          message: `${resourceName} already exists`
        });
      }

      // 23503 - foreign_key_violation → validation
      if (pgCode === "23503") {
        return new SupabaseServiceError({
          cause: error,
          code: "validation",
          isRetryable: false,
          isValidation: true,
          message: `Invalid reference in ${resourceName}`
        });
      }

      // 42P01 - undefined_table → notFound (relation doesn't exist)
      if (pgCode === "42P01") {
        return new SupabaseServiceError({
          cause: error,
          code: "not_found",
          isNotFound: true,
          isRetryable: false,
          message: `${resourceName} relation not found`
        });
      }

      // 08xxx - connection errors → connection
      if (pgCode.startsWith("08")) {
        return new SupabaseServiceError({
          cause: error,
          code: "connection",
          isRetryable: true,
          message: "Database connection error"
        });
      }
    }

    // Fallback for unknown errors
    const message = error instanceof Error ? error.message : "Unknown database error";
    log.error("Unknown database error", { error: toLoggableError(error), resourceName });
    return new SupabaseServiceError({
      cause: error,
      code: "unknown",
      isRetryable: false,
      message
    });
  }
}

/**
 * Type guard for SupabaseServiceError
 */
export function isSupabaseServiceError(error: unknown): error is SupabaseServiceError {
  return error instanceof SupabaseServiceError;
}

/**
 * Categorize a Supabase/Postgres error and return a SupabaseServiceError
 * This is the main entry point for error categorization in DB query functions
 */
export function categorizeSupabaseError(error: unknown, resourceName: string = "Resource"): SupabaseServiceError {
  if (isSupabaseServiceError(error)) {
    return error;
  }

  return SupabaseServiceError.fromPostgresError(error, resourceName);
}

/**
 * Tuple type for Supabase service layer operations
 */
export type SupabaseServiceResult<T> = ServiceResult<T, SupabaseServiceError>;
