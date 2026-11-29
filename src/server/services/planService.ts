import { ThinkingLevel, type GoogleGenAI } from '@google/genai';
import { CACHE_TTL_MS, LIMITS, TIMEOUTS_MS } from '../../shared/constants';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import {
  PersonalizedDailyPlanSchema,
  type PersonalizedDailyPlan,
} from '../../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { buildFallbackDailyPlan } from '../../shared/utils/impactMath';
import { buildDailyPlanPrompt } from '../prompts/planPrompt';
import { buildPlanSystemInstruction } from '../prompts/systemInstructions';
import { checkAndIncrementAiBudget } from '../utils/aiBudget';
import { TtlCache } from '../utils/cache';
import { logInfo } from '../utils/logger';
import { withTimeoutAndRetry } from '../utils/retry';
import { hashCacheKey, sanitizePlanOutput } from '../utils/sanitize';
import { GEMINI_FLASH_MODEL, getGeminiClient, type GeminiClientOptions } from './geminiClient';
import { DAILY_PLAN_RESPONSE_SCHEMA } from './planResponseSchema';

const defaultPlanCache = new TtlCache<PersonalizedDailyPlan>(
  CACHE_TTL_MS.PLAN,
  LIMITS.PLAN_CACHE_MAX_ENTRIES,
);

/**
 * Dependency overrides for testing `generatePersonalizedPlan`.
 */
export interface PlanServiceDeps {
  geminiApiKey?: string;
  aiClient?: GoogleGenAI | null;
  cache?: TtlCache<PersonalizedDailyPlan>;
  timeoutMs?: number;
  geminiOptions?: GeminiClientOptions;
}

/**
 * Generates a personalized daily plan via Gemini Flash structured JSON output,
 * caches identical profile+AQI-band requests, validates with Zod, and degrades gracefully on outage.
 */
export async function generatePersonalizedPlan(
  profile: HouseholdProfile,
  aqi: AirQualitySnapshot,
  deps: PlanServiceDeps = {},
): Promise<PersonalizedDailyPlan> {
  const cache = deps.cache ?? defaultPlanCache;
  const cacheKey = hashCacheKey({
    profile,
    aqiBand: aqi.category,
    aqiBucket: Math.round(aqi.aqi / LIMITS.PLAN_AQI_BUCKET_SIZE) * LIMITS.PLAN_AQI_BUCKET_SIZE,
    dominantPollutant: aqi.dominantPollutant,
  });

  const cached = cache.get(cacheKey);
  if (cached) {
    logInfo('plan_cache_hit', { detail: `aqiBand=${aqi.category}` });
    return cached;
  }

  logInfo('plan_cache_miss', { detail: `aqiBand=${aqi.category}` });
  const ai =
    deps.aiClient === undefined
      ? getGeminiClient(deps.geminiApiKey, deps.geminiOptions)
      : deps.aiClient;
  if (!ai || !checkAndIncrementAiBudget()) {
    return buildFallbackDailyPlan(profile, aqi);
  }

  try {
    const response = await withTimeoutAndRetry(
      async () =>
        ai.models.generateContent({
          model: GEMINI_FLASH_MODEL,
          contents: buildDailyPlanPrompt(profile, aqi),
          config: {
            systemInstruction: buildPlanSystemInstruction(profile.language),
            responseMimeType: 'application/json',
            responseSchema: DAILY_PLAN_RESPONSE_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      {
        timeoutMs: deps.timeoutMs ?? TIMEOUTS_MS.PLAN_GENERATION,
        retries: LIMITS.RETRY_SINGLE_ATTEMPT,
      },
    );

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return buildFallbackDailyPlan(profile, aqi);
    }

    const parsedJson: unknown = JSON.parse(rawText);
    const validated = PersonalizedDailyPlanSchema.safeParse(parsedJson);
    if (!validated.success) {
      return buildFallbackDailyPlan(profile, aqi);
    }

    const sanitized = sanitizePlanOutput({ ...validated.data, isFallback: false });
    cache.set(cacheKey, sanitized);
    return sanitized;
  } catch {
    return buildFallbackDailyPlan(profile, aqi);
  }
}
