import express, { type Express } from 'express';
import { DEFAULT_ALLOWED_ORIGINS, LIMITS } from '../shared/constants';
import type { AirQualitySnapshot, AqiQuery } from '../shared/schemas/aqi.schema';
import type { ChatRequest } from '../shared/schemas/chat.schema';
import type {
  CommunityChecklist,
  CommunityChecklistRequest,
} from '../shared/schemas/community.schema';
import type { PersonalizedDailyPlan, PlanRequest } from '../shared/schemas/plan.schema';
import { createAppCheckMiddleware, type AppCheckMiddlewareOptions } from './middleware/appCheck';
import { applySecurityMiddleware, createApiRateLimiter } from './middleware/security';
import { apiErrorHandler } from './middleware/validate';
import { createAqiRouter, type AqiRouterDeps } from './routes/aqi';
import { createChatRouter, type ChatRouterDeps } from './routes/chat';
import { createCommunityRouter, type CommunityRouterDeps } from './routes/community';
import { createHealthRouter } from './routes/health';
import { createPlanRouter, type PlanRouterDeps } from './routes/plan';
import type { GeminiClientOptions } from './services/geminiClient';
import { createRequestLogger } from './utils/logger';

/**
 * Optional dependency overrides used for testing Express routes with mocked services.
 */
export interface AppDependencies {
  geminiApiKey?: string;
  googleMapsApiKey?: string;
  allowedOrigins?: string[];
  isProduction?: boolean;
  allowEmbedding?: boolean;
  rateLimitMax?: number;
  aiRateLimitMax?: number;
  chatStreamTimeoutMs?: number;
  chatMaxConcurrentPerIp?: number;
  appCheckEnabled?: boolean;
  firebaseProjectNumber?: string;
  appCheckFetchFn?: typeof fetch;
  geminiOptions?: GeminiClientOptions;
  fetchAirQuality?: (query: AqiQuery) => Promise<AirQualitySnapshot>;
  generatePlan?: (req: PlanRequest & { aqi: AirQualitySnapshot }) => Promise<PersonalizedDailyPlan>;
  streamChat?: (
    req: ChatRequest & { aqi: AirQualitySnapshot },
    onChunk: (text: string) => void,
    signal?: AbortSignal,
  ) => Promise<void>;
  generateChecklist?: (req: CommunityChecklistRequest) => Promise<CommunityChecklist>;
}

function buildAppCheckOptions(deps: AppDependencies): AppCheckMiddlewareOptions {
  const opts: AppCheckMiddlewareOptions = {};
  if (deps.appCheckEnabled !== undefined) opts.enabled = deps.appCheckEnabled;
  if (deps.firebaseProjectNumber !== undefined) opts.projectNumber = deps.firebaseProjectNumber;
  if (deps.appCheckFetchFn !== undefined) opts.fetchFn = deps.appCheckFetchFn;
  return opts;
}

function buildAqiDeps(deps: AppDependencies): AqiRouterDeps {
  const opts: AqiRouterDeps = {};
  if (deps.googleMapsApiKey !== undefined) opts.googleMapsApiKey = deps.googleMapsApiKey;
  if (deps.fetchAirQuality !== undefined) opts.fetchAirQuality = deps.fetchAirQuality;
  return opts;
}

function buildPlanDeps(deps: AppDependencies): PlanRouterDeps {
  const opts: PlanRouterDeps = {};
  if (deps.geminiApiKey !== undefined) opts.geminiApiKey = deps.geminiApiKey;
  if (deps.googleMapsApiKey !== undefined) opts.googleMapsApiKey = deps.googleMapsApiKey;
  if (deps.aiRateLimitMax !== undefined) opts.aiRateLimitMax = deps.aiRateLimitMax;
  if (deps.geminiOptions !== undefined) opts.geminiOptions = deps.geminiOptions;
  if (deps.generatePlan !== undefined) opts.generatePlan = deps.generatePlan;
  if (deps.fetchAirQuality !== undefined) opts.fetchAirQuality = deps.fetchAirQuality;
  return opts;
}

function buildChatDeps(deps: AppDependencies): ChatRouterDeps {
  const opts: ChatRouterDeps = {};
  if (deps.geminiApiKey !== undefined) opts.geminiApiKey = deps.geminiApiKey;
  if (deps.googleMapsApiKey !== undefined) opts.googleMapsApiKey = deps.googleMapsApiKey;
  if (deps.aiRateLimitMax !== undefined) opts.aiRateLimitMax = deps.aiRateLimitMax;
  if (deps.chatStreamTimeoutMs !== undefined) opts.streamTimeoutMs = deps.chatStreamTimeoutMs;
  if (deps.chatMaxConcurrentPerIp !== undefined) opts.maxConcurrentPerIp = deps.chatMaxConcurrentPerIp;
  if (deps.geminiOptions !== undefined) opts.geminiOptions = deps.geminiOptions;
  if (deps.streamChat !== undefined) opts.streamChat = deps.streamChat;
  if (deps.fetchAirQuality !== undefined) opts.fetchAirQuality = deps.fetchAirQuality;
  return opts;
}

function buildCommunityDeps(deps: AppDependencies): CommunityRouterDeps {
  const opts: CommunityRouterDeps = {};
  if (deps.geminiApiKey !== undefined) opts.geminiApiKey = deps.geminiApiKey;
  if (deps.aiRateLimitMax !== undefined) opts.aiRateLimitMax = deps.aiRateLimitMax;
  if (deps.geminiOptions !== undefined) opts.geminiOptions = deps.geminiOptions;
  if (deps.generateChecklist !== undefined) opts.generateChecklist = deps.generateChecklist;
  return opts;
}

function mountApiMiddleware(app: Express, deps: AppDependencies): void {
  const allowedOrigins = deps.allowedOrigins ?? [...DEFAULT_ALLOWED_ORIGINS];
  const secOpts = {
    ...(deps.isProduction === undefined ? {} : { isProduction: deps.isProduction }),
    ...(deps.allowEmbedding === undefined ? {} : { allowEmbedding: deps.allowEmbedding }),
  };
  applySecurityMiddleware(app, allowedOrigins, secOpts);
  app.use(createRequestLogger());
  app.use('/api', createAppCheckMiddleware(buildAppCheckOptions(deps)));
  app.use('/api', createApiRateLimiter(deps.rateLimitMax ?? LIMITS.DEFAULT_API_RATE_LIMIT));
}

/**
 * Builds and configures the CleanBreath Express application.
 * Separated from server listening so integration tests can invoke routes directly.
 */
export function createApp(deps: AppDependencies = {}): Express {
  const app = express();
  app.set('trust proxy', 1);
  mountApiMiddleware(app, deps);
  app.use('/api', createHealthRouter());
  app.use('/api', createAqiRouter(buildAqiDeps(deps)));
  app.use('/api', createPlanRouter(buildPlanDeps(deps)));
  app.use('/api', createChatRouter(buildChatDeps(deps)));
  app.use('/api', createCommunityRouter(buildCommunityDeps(deps)));
  app.use(apiErrorHandler);
  return app;
}
