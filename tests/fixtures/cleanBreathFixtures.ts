import type { GoogleGenAI } from '@google/genai';
import { vi } from 'vitest';
import type { AirQualitySnapshot } from '../../src/shared/schemas/aqi.schema';
import type { CommunityChecklist } from '../../src/shared/schemas/community.schema';
import type { PersonalizedDailyPlan } from '../../src/shared/schemas/plan.schema';
import type { HouseholdProfile } from '../../src/shared/schemas/profile.schema';
import {
  buildFallbackCommunityChecklist,
  buildFallbackDailyPlan,
} from '../../src/shared/utils/impactMath';

export function buildProfile(overrides: Partial<HouseholdProfile> = {}): HouseholdProfile {
  return {
    location: { city: 'New Delhi', locality: 'Rohini Sector 13', lat: 28.73, lng: 77.12 },
    household: {
      householdSize: 4,
      hasChildren: true,
      hasElderly: false,
      hasRespiratorySensitivity: true,
      hasPets: false,
    },
    commuteMode: 'public_transit',
    homeType: 'apartment_high_rise',
    ownsAirPurifier: false,
    budgetLevel: 'low',
    language: 'en',
    ...overrides,
  };
}

export function buildAqiSnapshot(
  overrides: Partial<AirQualitySnapshot> = {},
): AirQualitySnapshot {
  return {
    locationLabel: 'Rohini Sector 13, New Delhi',
    lat: 28.73,
    lng: 77.12,
    aqi: 245,
    category: 'very_unhealthy',
    dominantPollutant: 'pm25',
    pollutants: { pm25: 175, pm10: 255, no2: 48, o3: 32 },
    forecast: [
      { hourLabel: '14:00', aqi: 155, category: 'unhealthy', isLowerPollutionWindow: true },
      { hourLabel: '20:00', aqi: 265, category: 'very_unhealthy', isLowerPollutionWindow: false },
    ],
    fetchedAt: '2026-11-27T08:00:00Z',
    source: 'Test Station',
    isFallback: false,
    ...overrides,
  };
}

export function buildDailyPlan(
  profile: HouseholdProfile = buildProfile(),
  aqi: AirQualitySnapshot = buildAqiSnapshot(),
): PersonalizedDailyPlan {
  return buildFallbackDailyPlan(profile, aqi);
}

export function buildChecklist(
  settingType: 'apartment_society' | 'school' = 'apartment_society',
  language: 'en' | 'hi' = 'en',
): CommunityChecklist {
  return buildFallbackCommunityChecklist({
    settingType,
    locality: 'Rohini Sector 13, New Delhi',
    aqi: 245,
    category: 'very_unhealthy',
    language,
  });
}

export function buildMockGenAi(handlers: {
  generateContent?: () => Promise<{ text?: string }>;
  generateContentStream?: (args: { contents: string; config?: { abortSignal?: AbortSignal } }) => Promise<AsyncIterable<{ text?: string }>>;
}): GoogleGenAI {
  return {
    models: {
      generateContent: handlers.generateContent ?? vi.fn(async () => ({ text: '{}' })),
      generateContentStream:
        handlers.generateContentStream ??
        vi.fn(async () => ({
          async *[Symbol.asyncIterator]() {
            yield { text: 'Test response.' };
          },
        })),
    },
  } as unknown as GoogleGenAI;
}
