import { Type, type Schema } from '@google/genai';

/**
 * Gemini structured-output schema enforcing transparent ImpactExplainer fields on every plan item.
 */
export const IMPACT_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    why: { type: Type.STRING },
    estimatedEffect: { type: Type.STRING },
    confidence: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
    isEstimateDisclaimer: { type: Type.STRING },
  },
  required: ['why', 'estimatedEffect', 'confidence', 'isEstimateDisclaimer'],
};

/**
 * Gemini structured-output JSON schema matching PersonalizedDailyPlan.
 */
export const DAILY_PLAN_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    personalizationSummary: { type: Type.STRING },
    routines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          period: { type: Type.STRING, enum: ['morning', 'afternoon', 'evening'] },
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          commuteGuidance: { type: Type.STRING },
          impact: IMPACT_RESPONSE_SCHEMA,
        },
        required: ['period', 'title', 'action', 'commuteGuidance', 'impact'],
      },
    },
    outdoorWindow: {
      type: Type.OBJECT,
      properties: {
        recommendedWindow: { type: Type.STRING },
        avoidWindow: { type: Type.STRING },
        guidance: { type: Type.STRING },
        impact: IMPACT_RESPONSE_SCHEMA,
      },
      required: ['recommendedWindow', 'avoidWindow', 'guidance', 'impact'],
    },
    maskGuidance: {
      type: Type.OBJECT,
      properties: {
        recommendedType: { type: Type.STRING },
        fitNote: { type: Type.STRING },
        whoNeedsItMost: { type: Type.STRING },
        impact: IMPACT_RESPONSE_SCHEMA,
      },
      required: ['recommendedType', 'fitNote', 'whoNeedsItMost', 'impact'],
    },
    cookingAndVentilation: {
      type: Type.OBJECT,
      properties: {
        bestVentilationTime: { type: Type.STRING },
        cookingTips: { type: Type.STRING },
        impact: IMPACT_RESPONSE_SCHEMA,
      },
      required: ['bestVentilationTime', 'cookingTips', 'impact'],
    },
    indoorHacks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.INTEGER },
          title: { type: Type.STRING },
          costTier: { type: Type.STRING, enum: ['free', 'low_cost', 'moderate'] },
          steps: { type: Type.STRING },
          honestyNote: { type: Type.STRING },
          impact: IMPACT_RESPONSE_SCHEMA,
        },
        required: ['rank', 'title', 'costTier', 'steps', 'honestyNote', 'impact'],
      },
    },
    sustainableAlternatives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ['transport', 'waste', 'cooking_energy', 'community'],
          },
          action: { type: Type.STRING },
          impact: IMPACT_RESPONSE_SCHEMA,
        },
        required: ['title', 'category', 'action', 'impact'],
      },
    },
    safetyNotice: {
      type: Type.OBJECT,
      properties: {
        medicalDisclaimer: { type: Type.STRING },
        severeSymptomEscalation: { type: Type.STRING },
      },
      required: ['medicalDisclaimer', 'severeSymptomEscalation'],
    },
  },
  required: [
    'personalizationSummary',
    'routines',
    'outdoorWindow',
    'maskGuidance',
    'cookingAndVentilation',
    'indoorHacks',
    'sustainableAlternatives',
    'safetyNotice',
  ],
};
