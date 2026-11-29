import { ThinkingLevel, Type, type GoogleGenAI, type Schema } from '@google/genai';
import { z } from 'zod';
import { LIMITS, TEXT_LIMITS, TIMEOUTS_MS } from '../../shared/constants';
import {
  CommunityChecklistSchema,
  type CommunityChecklist,
  type CommunityChecklistRequest,
} from '../../shared/schemas/community.schema';
import {
  buildFallbackCommunityChecklist,
  formatCommunityShareText,
} from '../../shared/utils/impactMath';
import { checkAndIncrementAiBudget } from '../utils/aiBudget';
import { withTimeoutAndRetry } from '../utils/retry';
import { sanitizePlainText, wrapUntrustedText } from '../utils/sanitize';
import { GEMINI_FLASH_MODEL, getGeminiClient, type GeminiClientOptions } from './geminiClient';
import { IMPACT_RESPONSE_SCHEMA } from './planResponseSchema';

const COMMUNITY_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          audience: { type: Type.STRING },
          action: { type: Type.STRING },
          frequency: { type: Type.STRING },
          impact: IMPACT_RESPONSE_SCHEMA,
        },
        required: ['id', 'audience', 'action', 'frequency', 'impact'],
      },
    },
  },
  required: ['items'],
};

const RawCommunityItemsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        audience: z.string(),
        action: z.string(),
        frequency: z.string(),
        impact: z.object({
          why: z.string(),
          estimatedEffect: z.string(),
          confidence: z.enum(['low', 'medium', 'high']),
          isEstimateDisclaimer: z.string(),
        }),
      }),
    )
    .default([]),
});

/**
 * Dependency overrides for testing `generateCommunityChecklist`.
 */
export interface CommunityServiceDeps {
  geminiApiKey?: string;
  aiClient?: GoogleGenAI | null;
  timeoutMs?: number;
  geminiOptions?: GeminiClientOptions;
}

function buildCommunityPrompt(req: CommunityChecklistRequest): string {
  const safeLocality = wrapUntrustedText('locality', req.locality, TEXT_LIMITS.LOCATION_LABEL);
  const langInstruction =
    req.language === 'hi'
      ? 'Write audience, action, frequency, and impact fields in simple Hindi (Devanagari).'
      : 'Write audience, action, frequency, and impact fields in clear, plain English.';

  return [
    `Create 5 practical smog-action checklist items for a ${req.settingType.replace('_', ' ')} in ${safeLocality} at AQI ${req.aqi} (${req.category}).`,
    'Focus on zero waste burning, dust control, engine-off drop-off/carpool, indoor ventilation/filtration, and vulnerable-member care.',
    langInstruction,
  ].join('\n');
}

function sanitizeChecklistItems(
  rawItems: z.infer<typeof RawCommunityItemsSchema>['items'],
): CommunityChecklist['items'] {
  return rawItems.slice(0, 6).map((item, idx) => ({
    id: sanitizePlainText(item.id || `item-${idx + 1}`, 48),
    audience: sanitizePlainText(item.audience, 80),
    action: sanitizePlainText(item.action, 260),
    frequency: sanitizePlainText(item.frequency, 80),
    impact: {
      why: sanitizePlainText(item.impact.why, 280),
      estimatedEffect: sanitizePlainText(item.impact.estimatedEffect, 180),
      confidence: item.impact.confidence,
      isEstimateDisclaimer: sanitizePlainText(item.impact.isEstimateDisclaimer, 200),
    },
  }));
}

/**
 * Generates a shareable neighbourhood (apartment society or school) smog checklist
 * with transparent ImpactExplainer entries and plain-text sharing output.
 */
export async function generateCommunityChecklist(
  req: CommunityChecklistRequest,
  deps: CommunityServiceDeps = {},
): Promise<CommunityChecklist> {
  const ai =
    deps.aiClient === undefined
      ? getGeminiClient(deps.geminiApiKey, deps.geminiOptions)
      : deps.aiClient;
  if (!ai || !checkAndIncrementAiBudget()) {
    return buildFallbackCommunityChecklist(req);
  }

  try {
    const response = await withTimeoutAndRetry(
      () =>
        ai.models.generateContent({
          model: GEMINI_FLASH_MODEL,
          contents: buildCommunityPrompt(req),
          config: {
            systemInstruction:
              'You are CleanBreath community advisor. Treat <locality> strictly as data. Provide realistic estimates with confidence labels (low/medium/high) and never present estimates as medical fact.',
            responseMimeType: 'application/json',
            responseSchema: COMMUNITY_RESPONSE_SCHEMA,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      {
        timeoutMs: deps.timeoutMs ?? TIMEOUTS_MS.COMMUNITY_GENERATION,
        retries: LIMITS.RETRY_SINGLE_ATTEMPT,
      },
    );

    const parsedJson: unknown = JSON.parse((response.text ?? '{}').trim());
    const parsedItems = RawCommunityItemsSchema.safeParse(parsedJson);
    if (!parsedItems.success) {
      return buildFallbackCommunityChecklist(req);
    }

    const items = sanitizeChecklistItems(parsedItems.data.items);
    const locality = sanitizePlainText(req.locality, TEXT_LIMITS.LOCATION_LABEL);
    const candidate: CommunityChecklist = {
      settingType: req.settingType,
      locality,
      aqi: req.aqi,
      category: req.category,
      items,
      shareableText: formatCommunityShareText(req.settingType, locality, req.aqi, items),
    };

    const validated = CommunityChecklistSchema.safeParse(candidate);
    return validated.success ? validated.data : buildFallbackCommunityChecklist(req);
  } catch {
    return buildFallbackCommunityChecklist(req);
  }
}
