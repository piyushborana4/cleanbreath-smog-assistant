import type { Response } from 'express';
import { TEXT_LIMITS } from '../../shared/constants';
import { sanitizePlainText } from './sanitize';

/**
 * Canonical machine-readable error codes returned by CleanBreath HTTP endpoints.
 */
export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTH_ERROR'
  | 'FORBIDDEN'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'AI_QUOTA'
  | 'AI_TIMEOUT'
  | 'AI_UNAVAILABLE'
  | 'UPSTREAM_ERROR'
  | 'INTERNAL_ERROR';

/**
 * Structured field-level validation issue returned on 400 responses.
 */
export interface ValidationIssue {
  path: string;
  message: string;
}

/**
 * Base typed application error with HTTP status and safe client-facing message.
 * Internal causes are logged server-side and never leaked directly to API consumers.
 */
export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number;
  readonly safeMessage: string;
  readonly issues: ValidationIssue[] | undefined;

  constructor(
    code: AppErrorCode,
    status: number,
    safeMessage: string,
    internalMessage?: string,
    issues?: ValidationIssue[],
  ) {
    super(internalMessage ?? safeMessage);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.safeMessage = safeMessage;
    this.issues = issues;
  }
}

/**
 * 400 Bad Request error carrying optional Zod validation issues.
 */
export class ValidationError extends AppError {
  constructor(safeMessage: string, issues?: ValidationIssue[]) {
    super('VALIDATION_ERROR', 400, safeMessage, safeMessage, issues);
    this.name = 'ValidationError';
  }
}

/**
 * 401 Unauthorized error for missing or invalid App Check tokens.
 */
export class AuthError extends AppError {
  constructor(safeMessage: string) {
    super('AUTH_ERROR', 401, safeMessage);
    this.name = 'AuthError';
  }
}

interface HttpLikeError {
  status?: number;
  statusCode?: number;
  type?: string;
  message?: string;
}

function readStringProp(obj: object, key: string): string | undefined {
  const val: unknown = Reflect.get(obj, key);
  return typeof val === 'string' ? val : undefined;
}

function readNumberProp(obj: object, key: string): number | undefined {
  const val: unknown = Reflect.get(obj, key);
  return typeof val === 'number' ? val : undefined;
}

function readHttpLikeProps(err: unknown): HttpLikeError {
  if (typeof err !== 'object' || err === null) {
    return {};
  }
  const status = readNumberProp(err, 'status');
  const statusCode = readNumberProp(err, 'statusCode');
  const type = readStringProp(err, 'type');
  const message = readStringProp(err, 'message');
  return {
    ...(status === undefined ? {} : { status }),
    ...(statusCode === undefined ? {} : { statusCode }),
    ...(type === undefined ? {} : { type }),
    ...(message === undefined ? {} : { message }),
  };
}

/**
 * Maps any thrown value (AppError, Express body-parser error, CORS error, or unknown error)
 * into a typed AppError with sanitized external copy.
 */
export function toAppError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }

  const rawMessage = err instanceof Error ? err.message : undefined;
  const props = readHttpLikeProps(err);
  const message = rawMessage ?? props.message ?? 'Internal server error';

  if (message.includes('CORS')) {
    return new AppError('FORBIDDEN', 403, 'CORS origin forbidden', message);
  }
  const rawStatus = props.status ?? props.statusCode;
  if (rawStatus === 413 || props.type === 'entity.too.large') {
    return new AppError('PAYLOAD_TOO_LARGE', 413, 'Request payload exceeds 64kb limit', message);
  }
  if (rawStatus === 400 || props.type === 'entity.parse.failed') {
    return new AppError('VALIDATION_ERROR', 400, 'Malformed JSON request body', message);
  }
  return new AppError(
    'INTERNAL_ERROR',
    500,
    'An unexpected server error occurred',
    sanitizePlainText(message, TEXT_LIMITS.ERROR_DETAIL),
  );
}

/**
 * Single HTTP error response serializer used across all Express routes and global error middleware.
 */
export function sendErrorResponse(res: Response, err: unknown): AppError {
  const appErr = toAppError(err);
  res.status(appErr.status).json({
    error: appErr.safeMessage,
    code: appErr.code,
    ...(appErr.issues ? { issues: appErr.issues } : {}),
  });
  return appErr;
}
