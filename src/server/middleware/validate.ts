import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { TEXT_LIMITS } from '../../shared/constants';
import { ValidationError, sendErrorResponse, toAppError } from '../utils/errors';
import { logError } from '../utils/logger';

/**
 * Parses arbitrary data against a Zod schema and throws a typed ValidationError on failure.
 */
export function parseWithSchema<T>(schema: ZodType<T>, input: unknown, errorMessage: string): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError(
      errorMessage,
      parsed.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    );
  }
  return parsed.data;
}

/**
 * Validates `req.body` against a Zod schema, sets `res.locals.validatedBody`, and forwards sanitized data or 400 error.
 */
export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = parseWithSchema(schema, req.body, 'Invalid request payload');
      req.body = parsed;
      res.locals.validatedBody = parsed;
      next();
    } catch (err) {
      sendErrorResponse(res, err);
    }
  };
}

/**
 * Retrieves the typed body verified by `validateBody` stored on `res.locals`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
export function getValidatedBody<T>(res: Response, req?: Request): T {
  const candidate = (res.locals.validatedBody ?? req?.body) as T | undefined;
  if (candidate === undefined) {
    throw new ValidationError('Request body was not validated');
  }
  return candidate;
}

/**
 * Global Express error handler delegating all errors through the unified AppError mapper
 * while logging structured metadata without leaking internal stack traces.
 */
export function apiErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const appErr = toAppError(err);

  logError('api_unhandled_error', {
    method: req.method,
    path: req.path,
    statusCode: appErr.status,
    detail: appErr.message.slice(0, TEXT_LIMITS.ERROR_DETAIL),
  });

  sendErrorResponse(res, appErr);
}
