import crypto from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { API_ROUTES, CACHE_TTL_MS, EXTERNAL_ENDPOINTS } from '../../shared/constants';
import { AuthError, sendErrorResponse } from '../utils/errors';

const JwkKeySchema = z.object({
  kid: z.string().min(1),
  kty: z.string().min(1),
  n: z.string().optional(),
  e: z.string().optional(),
  alg: z.string().optional(),
  use: z.string().optional(),
});

const JwksResponseSchema = z.object({
  keys: z.array(JwkKeySchema).default([]),
});

type JwkKey = z.infer<typeof JwkKeySchema>;

interface JwksCacheEntry {
  keys: JwkKey[];
  expiresAt: number;
}

/**
 * Configuration options for Firebase App Check Express middleware.
 */
export interface AppCheckMiddlewareOptions {
  enabled?: boolean;
  projectNumber?: string;
  fetchFn?: typeof fetch;
}

let cachedJwks: JwksCacheEntry | null = null;

function decodeBase64UrlJson<T>(segment: string, schema: z.ZodType<T>): T | null {
  const normalized = segment.replaceAll('-', '+').replaceAll('_', '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  const parsedJson: unknown = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
  const result = schema.safeParse(parsedJson);
  return result.success ? result.data : null;
}

async function getAppCheckJwks(fetchFn: typeof fetch): Promise<JwkKey[]> {
  if (cachedJwks && cachedJwks.expiresAt > Date.now()) {
    return cachedJwks.keys;
  }
  const res = await fetchFn(EXTERNAL_ENDPOINTS.APP_CHECK_JWKS);
  if (!res.ok) {
    throw new Error(`Failed to load Firebase App Check JWKS (${res.status})`);
  }
  const parsed = JwksResponseSchema.safeParse(await res.json());
  const keys = parsed.success ? parsed.data.keys : [];
  cachedJwks = { keys, expiresAt: Date.now() + CACHE_TTL_MS.JWKS };
  return keys;
}

const JwtHeaderSchema = z.object({
  alg: z.string().optional(),
  kid: z.string().optional(),
});

const JwtPayloadSchema = z.object({
  iss: z.string().optional(),
  aud: z.array(z.string()).optional(),
  exp: z.number().optional(),
});

function hasValidClaims(
  payload: z.infer<typeof JwtPayloadSchema>,
  projectNumber: string,
): boolean {
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return false;
  }
  if (!projectNumber) {
    return true;
  }
  const expectedIss = `https://firebaseappcheck.googleapis.com/${projectNumber}`;
  const expectedAud = `projects/${projectNumber}`;
  return (
    payload.iss === expectedIss &&
    Array.isArray(payload.aud) &&
    payload.aud.includes(expectedAud)
  );
}

/**
 * Verifies a Firebase App Check RS256 JWT token against Google's public JWKS endpoint.
 */
export async function verifyAppCheckJwt(
  token: string,
  projectNumber: string,
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return false;

  const header = decodeBase64UrlJson(headerB64, JwtHeaderSchema);
  if (header?.alg !== 'RS256' || !header.kid) return false;

  const payload = decodeBase64UrlJson(payloadB64, JwtPayloadSchema);
  if (!payload || !hasValidClaims(payload, projectNumber)) return false;

  const keys = await getAppCheckJwks(fetchFn);
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return false;

  const cryptoJwk: crypto.JsonWebKey = {
    kty: jwk.kty,
    ...(jwk.n ? { n: jwk.n } : {}),
    ...(jwk.e ? { e: jwk.e } : {}),
    ...(jwk.alg ? { alg: jwk.alg } : {}),
  };

  const publicKey = crypto.createPublicKey({ key: cryptoJwk, format: 'jwk' });
  const sigBuffer = Buffer.from(sigB64.replaceAll('-', '+').replaceAll('_', '/'), 'base64');
  return crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`),
    publicKey,
    sigBuffer,
  );
}

/**
 * Clears the cached App Check JWKS keys (primarily for isolated unit tests).
 */
export function resetAppCheckJwksCache(): void {
  cachedJwks = null;
}

async function verifyIncomingAppCheck(
  req: Request,
  res: Response,
  next: NextFunction,
  projectNumber: string,
  fetchFn: typeof fetch,
): Promise<void> {
  const token = req.header('X-Firebase-AppCheck')?.trim();
  if (!token) {
    sendErrorResponse(res, new AuthError('Missing Firebase App Check token.'));
    return;
  }

  try {
    const valid = await verifyAppCheckJwt(token, projectNumber, fetchFn);
    if (!valid) {
      sendErrorResponse(res, new AuthError('Invalid Firebase App Check token.'));
      return;
    }
    next();
  } catch {
    sendErrorResponse(res, new AuthError('Unable to verify Firebase App Check token.'));
  }
}

/**
 * Optional Express middleware verifying `X-Firebase-AppCheck` tokens when enabled via environment flag.
 * Remains a transparent pass-through in local development unless `FIREBASE_APP_CHECK_ENABLED=true`.
 */
export function createAppCheckMiddleware(options: AppCheckMiddlewareOptions = {}): RequestHandler {
  const enabled =
    options.enabled ?? process.env.FIREBASE_APP_CHECK_ENABLED?.trim().toLowerCase() === 'true';
  const projectNumber = (options.projectNumber ?? process.env.FIREBASE_PROJECT_NUMBER ?? '').trim();
  const fetchFn = options.fetchFn ?? fetch;

  return (req: Request, res: Response, next: NextFunction) => {
    if (!enabled || req.path === API_ROUTES.HEALTH) {
      next();
      return;
    }
    void verifyIncomingAppCheck(req, res, next, projectNumber, fetchFn);
  };
}
