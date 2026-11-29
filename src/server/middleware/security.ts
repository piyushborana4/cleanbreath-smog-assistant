import compression from 'compression';
import cors from 'cors';
import express, { type Express, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { CACHE_TTL_MS, LIMITS } from '../../shared/constants';

/**
 * Configuration options controlling framing and CSP behavior.
 */
export interface SecurityMiddlewareOptions {
  isProduction?: boolean;
  allowEmbedding?: boolean;
}

const FIREBASE_CONNECT_SOURCES = [
  'https://*.googleapis.com',
  'https://*.firebaseio.com',
  'https://identitytoolkit.googleapis.com',
  'https://securetoken.googleapis.com',
  'https://firebaseappcheck.googleapis.com',
];

const PREVIEW_FRAME_ANCESTORS = [
  "'self'",
  'https://aistudio.google.com',
  'https://*.aistudio.google.com',
  'https://*.google.com',
  'https://*.usercontent.goog',
];

function buildHelmetOptions(strictFraming: boolean, strictProdCsp: boolean) {
  return {
    xFrameOptions: strictFraming ? ({ action: 'deny' } as const) : false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' as const },
    crossOriginResourcePolicy: strictFraming ? ({ policy: 'same-origin' } as const) : false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: strictProdCsp
          ? ["'self'"]
          : ["'self'", "'unsafe-inline'", 'https://apis.google.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: strictProdCsp
          ? ["'self'", ...FIREBASE_CONNECT_SOURCES]
          : ["'self'", 'ws:', 'wss:', ...FIREBASE_CONNECT_SOURCES],
        frameSrc: ["'self'", 'https://*.firebaseapp.com', 'https://accounts.google.com'],
        frameAncestors: strictFraming ? ["'self'"] : PREVIEW_FRAME_ANCESTORS,
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        upgradeInsecureRequests: null,
      },
    },
  };
}

function createCorsMiddleware(allowedOrigins: string[]): RequestHandler {
  return cors((req, callback) => {
    const origin = req.header('Origin');
    if (!origin) {
      callback(null, { origin: true });
      return;
    }
    const normalized = origin.replace(/\/+$/, '');
    const rawHost = req.header('x-forwarded-host') ?? req.header('host') ?? '';
    const host = rawHost.split(',', 1)[0]?.trim();
    const isSameHost = Boolean(
      host && (normalized === `https://${host}` || normalized === `http://${host}`),
    );

    if (allowedOrigins.includes(normalized) || isSameHost) {
      callback(null, {
        origin: true,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Firebase-AppCheck'],
        maxAge: CACHE_TTL_MS.CORS_MAX_AGE_SECONDS,
      });
      return;
    }

    callback(new Error('Origin not allowed by CORS policy'));
  });
}

function createRateLimiter(maxRequests: number, errorMessage: string): RequestHandler {
  return rateLimit({
    windowMs: CACHE_TTL_MS.RATE_LIMIT_WINDOW,
    limit: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: errorMessage },
  });
}

/**
 * Applies Helmet security headers, strict CORS allow-list + same-origin verification,
 * gzip compression, and JSON body size cap.
 */
export function applySecurityMiddleware(
  app: Express,
  allowedOrigins: string[],
  options: SecurityMiddlewareOptions = {},
): void {
  app.disable('x-powered-by');

  const isProd = options.isProduction ?? process.env.NODE_ENV === 'production';
  const rawAllowEmbedding = (process.env.ALLOW_EMBEDDING ?? '').trim();
  const allowEmbedding =
    options.allowEmbedding ??
    (rawAllowEmbedding === '' ? !isProd : rawAllowEmbedding.toLowerCase() === 'true');

  app.use(helmet(buildHelmetOptions(!allowEmbedding, isProd && !allowEmbedding)));
  app.use(createCorsMiddleware(allowedOrigins));
  app.use(compression());
  app.use(express.json({ limit: LIMITS.MAX_JSON_BODY }));
}

/**
 * Creates a general rate-limiting middleware for non-AI /api routes.
 */
export function createApiRateLimiter(maxRequests: number = LIMITS.DEFAULT_API_RATE_LIMIT): RequestHandler {
  return createRateLimiter(
    maxRequests,
    'Too many requests from this client. Please wait a few minutes and try again.',
  );
}

/**
 * Creates a strict rate-limiting middleware for Gemini AI endpoints
 * (/api/plan, /api/chat, /api/community/checklist).
 */
export function createAiRateLimiter(maxRequests: number = LIMITS.DEFAULT_AI_RATE_LIMIT): RequestHandler {
  return createRateLimiter(
    maxRequests,
    'Too many AI requests. Please wait a few minutes before trying again.',
  );
}
