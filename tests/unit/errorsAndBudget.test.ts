// @vitest-environment node
import type { Response } from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkAndIncrementAiBudget, resetAiBudgetForTest } from '../../src/server/utils/aiBudget';
import {
  AppError,
  AuthError,
  ValidationError,
  sendErrorResponse,
  toAppError,
} from '../../src/server/utils/errors';

interface MockJsonResponse {
  statusCode: number;
  body: unknown;
}

function createMockRes(): { res: Response; result: MockJsonResponse } {
  const result: MockJsonResponse = { statusCode: 200, body: undefined };
  const res = {
    status(code: number) {
      result.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      result.body = payload;
      return this;
    },
  } as unknown as Response;
  return { res, result };
}

describe('errors hierarchy and AI daily budget', () => {
  const prevBudget = process.env.AI_DAILY_BUDGET;

  afterEach(() => {
    resetAiBudgetForTest();
    vi.useRealTimers();
    if (prevBudget === undefined) {
      delete process.env.AI_DAILY_BUDGET;
    } else {
      process.env.AI_DAILY_BUDGET = prevBudget;
    }
  });

  it('constructs ValidationError, AuthError, and AppError with safe messages', () => {
    const valErr = new ValidationError('Invalid location', [{ path: 'city', message: 'Required' }]);
    expect(valErr.code).toBe('VALIDATION_ERROR');
    expect(valErr.status).toBe(400);
    expect(valErr.issues).toEqual([{ path: 'city', message: 'Required' }]);

    const authErr = new AuthError('Missing App Check token');
    expect(authErr.code).toBe('AUTH_ERROR');
    expect(authErr.status).toBe(401);

    const custom = new AppError('UPSTREAM_ERROR', 502, 'Provider unreachable', 'secret stack');
    expect(custom.safeMessage).toBe('Provider unreachable');
    expect(custom.message).toBe('secret stack');
  });

  it('maps unknown, CORS, payload-too-large, and malformed JSON errors safely via toAppError and sendErrorResponse', () => {
    const corsErr = toAppError(new Error('Blocked by CORS policy'));
    expect(corsErr.code).toBe('FORBIDDEN');
    expect(corsErr.status).toBe(403);

    const largeErr = toAppError({ status: 413, type: 'entity.too.large' });
    expect(largeErr.code).toBe('PAYLOAD_TOO_LARGE');
    expect(largeErr.status).toBe(413);

    const parseErr = toAppError({ statusCode: 400, type: 'entity.parse.failed' });
    expect(parseErr.code).toBe('VALIDATION_ERROR');
    expect(parseErr.status).toBe(400);

    const unknownErr = toAppError('raw unexpected failure');
    expect(unknownErr.code).toBe('INTERNAL_ERROR');
    expect(unknownErr.status).toBe(500);
    expect(unknownErr.safeMessage).toBe('An unexpected server error occurred');

    const { res, result } = createMockRes();
    const emitted = sendErrorResponse(
      res,
      new ValidationError('Invalid body', [{ path: 'aqi', message: 'Must be <= 500' }]),
    );
    expect(emitted.status).toBe(400);
    expect(result.statusCode).toBe(400);
    expect(result.body).toEqual({
      error: 'Invalid body',
      code: 'VALIDATION_ERROR',
      issues: [{ path: 'aqi', message: 'Must be <= 500' }],
    });
  });

  it('enforces daily AI budget limits and resets on calendar day rollover or explicit test reset', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-29T10:00:00Z'));
    resetAiBudgetForTest();
    process.env.AI_DAILY_BUDGET = '2';

    expect(checkAndIncrementAiBudget()).toBe(true);
    expect(checkAndIncrementAiBudget()).toBe(true);
    expect(checkAndIncrementAiBudget()).toBe(false);

    vi.setSystemTime(new Date('2026-11-30T10:00:00Z'));
    expect(checkAndIncrementAiBudget()).toBe(true);

    resetAiBudgetForTest();
    expect(checkAndIncrementAiBudget()).toBe(true);
  });
});
