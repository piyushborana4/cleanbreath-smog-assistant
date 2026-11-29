import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { sanitizePlainText } from '../../src/server/utils/sanitize';
import {
  AirQualitySnapshotSchema,
  AqiQuerySchema,
  type AqiCategory,
} from '../../src/shared/schemas/aqi.schema';
import { ChatRequestSchema } from '../../src/shared/schemas/chat.schema';
import { CommunityChecklistRequestSchema } from '../../src/shared/schemas/community.schema';
import { PersonalizedDailyPlanSchema } from '../../src/shared/schemas/plan.schema';
import { HouseholdProfileSchema, type CommuteMode } from '../../src/shared/schemas/profile.schema';
import { getLocalizedAqiText, mapNumericAqiToCategory } from '../../src/shared/utils/aqiCategories';
import {
  estimateCommuteCo2eSavedGrams,
  IMPACT_MODEL_ASSUMPTIONS,
  summarizeForecastWindows,
} from '../../src/shared/utils/impactMath';

const CATEGORY_ORDER: Record<AqiCategory, number> = {
  good: 0,
  moderate: 1,
  sensitive: 2,
  unhealthy: 3,
  very_unhealthy: 4,
  severe: 5,
};

describe('Property-based invariants (fast-check)', () => {
  it('sanitizePlainText never emits angle brackets or script payloads and obeys maxLen', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer({ min: 0, max: 500 }), (raw, maxLen) => {
        const cleaned = sanitizePlainText(raw, maxLen);
        expect(cleaned).not.toContain('<');
        expect(cleaned).not.toContain('>');
        expect(cleaned.toLowerCase()).not.toContain('<script');
        expect(cleaned.length).toBeLessThanOrEqual(maxLen);
      }),
    );

    fc.assert(
      fc.property(fc.string(), fc.string(), (inner, tail) => {
        const payload = `<script>alert(1)</script><img onerror=x>${inner}<svg>${tail}`;
        const cleaned = sanitizePlainText(payload, 500);
        expect(cleaned).not.toContain('<');
        expect(cleaned).not.toContain('>');
      }),
    );
  });

  it('AQI category mapping covers 0-500 monotonically with bilingual metadata', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 500 }),
        fc.integer({ min: 0, max: 500 }),
        fc.constantFrom<'en' | 'hi'>('en', 'hi'),
        (a, b, lang) => {
          const low = Math.min(a, b);
          const high = Math.max(a, b);
          const catLow = mapNumericAqiToCategory(low);
          const catHigh = mapNumericAqiToCategory(high);

          expect(CATEGORY_ORDER[catLow]).toBeLessThanOrEqual(CATEGORY_ORDER[catHigh]);
          const metaLow = getLocalizedAqiText(catLow, lang);
          const metaHigh = getLocalizedAqiText(catHigh, lang);
          expect(metaLow.label.length).toBeGreaterThan(0);
          expect(metaLow.guidance.length).toBeGreaterThan(0);
          expect(metaHigh.label.length).toBeGreaterThan(0);
        },
      ),
    );
  });

  it('impact calculations stay non-negative, finite, and within documented physical bounds', () => {
    const commuteModes = HouseholdProfileSchema.shape.commuteMode.options as readonly CommuteMode[];
    const targets = ['public_transit', 'carpool', 'walk_cycle', 'work_from_home'] as const;
    const maxFactor = Math.max(
      ...Object.values(IMPACT_MODEL_ASSUMPTIONS.transportEmissionFactorsGramsPerKm),
    );

    fc.assert(
      fc.property(
        fc.constantFrom(...commuteModes),
        fc.constantFrom(...targets),
        fc.double({ min: -50, max: 500, noNaN: true }),
        (fromMode, toMode, distanceKm) => {
          const saved = estimateCommuteCo2eSavedGrams(fromMode, toMode, distanceKm);
          expect(Number.isFinite(saved)).toBe(true);
          expect(saved).toBeGreaterThanOrEqual(0);
          expect(saved).toBeLessThanOrEqual(maxFactor * 200);
        },
      ),
    );

    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            hourLabel: fc.string({ minLength: 1, maxLength: 12 }),
            aqi: fc.integer({ min: 0, max: 500 }),
            category: fc.constantFrom<AqiCategory>(
              'good',
              'moderate',
              'sensitive',
              'unhealthy',
              'very_unhealthy',
              'severe',
            ),
            isLowerPollutionWindow: fc.boolean(),
          }),
          { minLength: 0, maxLength: 24 },
        ),
        (forecast) => {
          const summary = summarizeForecastWindows(forecast);
          expect(summary.bestLabel.length).toBeGreaterThan(0);
          expect(summary.worstLabel.length).toBeGreaterThan(0);
          if (forecast.length === 0) return;

          const minAqi = Math.min(...forecast.map((f) => f.aqi));
          const maxAqi = Math.max(...forecast.map((f) => f.aqi));
          expect(summary.bestLabel).toContain(`AQI ~${minAqi}`);
          expect(summary.worstLabel).toContain(`AQI ~${maxAqi}`);
        },
      ),
    );
  });

  it('Zod schema safeParse never throws non-validation errors on arbitrary payloads', () => {
    const schemas = [
      AqiQuerySchema,
      AirQualitySnapshotSchema,
      HouseholdProfileSchema,
      PersonalizedDailyPlanSchema,
      ChatRequestSchema,
      CommunityChecklistRequestSchema,
    ];

    fc.assert(
      fc.property(fc.anything(), (arbitraryPayload) => {
        for (const schema of schemas) {
          const result = schema.safeParse(arbitraryPayload);
          expect(typeof result.success).toBe('boolean');
        }
      }),
      { numRuns: 100 },
    );
  });
});
