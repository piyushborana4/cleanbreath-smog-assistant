import { z } from 'zod';
import { AirQualitySnapshotSchema } from './aqi.schema';
import { HouseholdProfileSchema } from './profile.schema';

const ConfidenceLevelSchema = z.enum(['low', 'medium', 'high']);

/**
 * Confidence level assigned to every impact estimate.
 */
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

/**
 * Impact Explainer schema attached to every routine, indoor hack, and sustainable alternative.
 */
export const ImpactExplainerSchema = z.object({
  why: z.string().min(5).max(320),
  estimatedEffect: z.string().min(3).max(180),
  confidence: ConfidenceLevelSchema,
  isEstimateDisclaimer: z.string().min(5).max(200),
});

/**
 * Quantified exposure-reduction rationale paired with confidence and estimate disclaimer.
 */
export type ImpactExplainer = z.infer<typeof ImpactExplainerSchema>;

const DailyRoutineItemSchema = z.object({
  period: z.enum(['morning', 'afternoon', 'evening']),
  title: z.string().min(3).max(120),
  action: z.string().min(5).max(360),
  commuteGuidance: z.string().min(3).max(260),
  impact: ImpactExplainerSchema,
});

/**
 * Time-of-day routine recommendation item.
 */
export type DailyRoutineItem = z.infer<typeof DailyRoutineItemSchema>;

const OutdoorWindowSchema = z.object({
  recommendedWindow: z.string().min(3).max(140),
  avoidWindow: z.string().min(3).max(140),
  guidance: z.string().min(5).max(300),
  impact: ImpactExplainerSchema,
});

const MaskGuidanceSchema = z.object({
  recommendedType: z.string().min(2).max(120),
  fitNote: z.string().min(5).max(240),
  whoNeedsItMost: z.string().min(5).max(220),
  impact: ImpactExplainerSchema,
});

const CookingVentilationSchema = z.object({
  bestVentilationTime: z.string().min(3).max(160),
  cookingTips: z.string().min(5).max(300),
  impact: ImpactExplainerSchema,
});

const IndoorHackSchema = z.object({
  rank: z.number().int().min(1).max(6),
  title: z.string().min(3).max(120),
  costTier: z.enum(['free', 'low_cost', 'moderate']),
  steps: z.string().min(5).max(320),
  honestyNote: z.string().min(5).max(240),
  impact: ImpactExplainerSchema,
});

/**
 * Ranked, budget-aware indoor air quality hack.
 */
export type IndoorHack = z.infer<typeof IndoorHackSchema>;

const SustainableAlternativeSchema = z.object({
  title: z.string().min(3).max(120),
  category: z.enum(['transport', 'waste', 'cooking_energy', 'community']),
  action: z.string().min(5).max(300),
  impact: ImpactExplainerSchema,
});

/**
 * Sustainable low-emission alternative with quantified estimate.
 */
export type SustainableAlternative = z.infer<typeof SustainableAlternativeSchema>;

const SafetyNoticeSchema = z.object({
  medicalDisclaimer: z.string().min(10).max(320),
  severeSymptomEscalation: z.string().min(10).max(320),
});

/**
 * Full structured daily plan returned by Gemini and validated by Zod.
 */
export const PersonalizedDailyPlanSchema = z.object({
  personalizationSummary: z.string().min(10).max(380),
  routines: z.array(DailyRoutineItemSchema).length(3),
  outdoorWindow: OutdoorWindowSchema,
  maskGuidance: MaskGuidanceSchema,
  cookingAndVentilation: CookingVentilationSchema,
  indoorHacks: z.array(IndoorHackSchema).min(3).max(5),
  sustainableAlternatives: z.array(SustainableAlternativeSchema).min(3).max(4),
  safetyNotice: SafetyNoticeSchema,
  isFallback: z.boolean().optional(),
});

/**
 * Validated personalized daily protection plan payload.
 */
export type PersonalizedDailyPlan = z.infer<typeof PersonalizedDailyPlanSchema>;

/**
 * Request body schema for POST /api/plan.
 * Client-supplied AQI is optional and ignored server-side in favor of authoritative cached AQI.
 */
export const PlanRequestSchema = z.object({
  profile: HouseholdProfileSchema,
  aqi: AirQualitySnapshotSchema.optional(),
});

/**
 * Validated request payload for POST /api/plan.
 */
export type PlanRequest = z.infer<typeof PlanRequestSchema>;
