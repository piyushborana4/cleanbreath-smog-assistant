import { Router, type NextFunction, type Request, type Response } from 'express';
import { API_ROUTES, LIMITS } from '../../shared/constants';
import type { AirQualitySnapshot, AqiQuery } from '../../shared/schemas/aqi.schema';
import {
  PlanRequestSchema,
  type PersonalizedDailyPlan,
  type PlanRequest,
} from '../../shared/schemas/plan.schema';
import { createAiRateLimiter } from '../middleware/security';
import { getValidatedBody, validateBody } from '../middleware/validate';
import type { GeminiClientOptions } from '../services/geminiClient';
import { generatePersonalizedPlan } from '../services/planService';
import { resolveServerAqiForProfile } from './aqiContext';

/**
 * Dependency overrides for POST /api/plan route handler.
 */
export interface PlanRouterDeps {
  geminiApiKey?: string;
  googleMapsApiKey?: string;
  aiRateLimitMax?: number;
  geminiOptions?: GeminiClientOptions;
  generatePlan?: (req: PlanRequest & { aqi: AirQualitySnapshot }) => Promise<PersonalizedDailyPlan>;
  fetchAirQuality?: (query: AqiQuery) => Promise<AirQualitySnapshot>;
}

/**
 * Creates POST /api/plan route returning a structured, impact-explained daily plan.
 * Always re-fetches current AQI on the server based on profile location and language.
 */
export function createPlanRouter(deps: PlanRouterDeps = {}): Router {
  const router = Router();
  const generator =
    deps.generatePlan ??
    ((body: PlanRequest & { aqi: AirQualitySnapshot }) =>
      generatePersonalizedPlan(body.profile, body.aqi, {
        ...(deps.geminiApiKey === undefined ? {} : { geminiApiKey: deps.geminiApiKey }),
        ...(deps.geminiOptions === undefined ? {} : { geminiOptions: deps.geminiOptions }),
      }));

  const handlePlan = async (req: Request, res: Response): Promise<void> => {
    const body = getValidatedBody<PlanRequest>(res, req);
    const serverAqi = await resolveServerAqiForProfile(
      body.profile,
      deps.fetchAirQuality,
      deps.googleMapsApiKey,
    );
    const plan = await generator({ profile: body.profile, aqi: serverAqi });
    res.status(200).json(plan);
  };

  router.post(
    API_ROUTES.PLAN,
    createAiRateLimiter(deps.aiRateLimitMax ?? LIMITS.DEFAULT_AI_RATE_LIMIT),
    validateBody(PlanRequestSchema),
    (req: Request, res: Response, next: NextFunction) => {
      void handlePlan(req, res).catch(next);
    },
  );

  return router;
}
