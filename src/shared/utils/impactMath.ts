import type { AirQualitySnapshot } from '../schemas/aqi.schema';
import type { CommuteMode } from '../schemas/profile.schema';
export { buildFallbackCommunityChecklist, formatCommunityShareText } from './fallbackCommunityChecklist';
export { buildFallbackDailyPlan } from './fallbackDailyPlan';

/**
 * Documented modeling assumptions underlying CleanBreath impact calculations.
 * Every estimate is directional environmental guidance and never a clinical guarantee.
 */
export const IMPACT_MODEL_ASSUMPTIONS = {
  transportEmissionFactorsGramsPerKm: {
    car_solo: 170,
    two_wheeler: 75,
    carpool: 65,
    public_transit: 35,
    walk_cycle: 0,
    work_from_home: 0,
  } as const,
  transportSource: 'DEFRA / IPCC average urban passenger-km tailpipe emission benchmarks',
  indoorFiltrationRange:
    '35–75% closed-room PM2.5 reduction assuming matched CADR and closed outer doors',
  biomassBurningFactor:
    '15–30 g direct PM2.5 avoided per kg of dry garden/municipal waste not open-burned',
} as const;

/**
 * Estimates round-trip CO2e saved (in grams) for an urban trip when shifting commute modes.
 * Values use conservative DEFRA/IPCC urban passenger averages documented in IMPACT_MODEL_ASSUMPTIONS.
 */
export function estimateCommuteCo2eSavedGrams(
  fromMode: CommuteMode,
  toMode: 'public_transit' | 'carpool' | 'walk_cycle' | 'work_from_home',
  distanceKm = 10,
): number {
  const factors = IMPACT_MODEL_ASSUMPTIONS.transportEmissionFactorsGramsPerKm;
  const safeDistance = Math.max(1, Math.min(200, distanceKm));
  const delta = factors[fromMode] - factors[toMode];
  return Math.max(0, Math.round(delta * safeDistance));
}

/**
 * Finds the lowest-AQI upcoming window from a forecast array.
 */
export function summarizeForecastWindows(forecast: AirQualitySnapshot['forecast']): {
  bestLabel: string;
  worstLabel: string;
} {
  if (forecast.length === 0) {
    return {
      bestLabel: '13:00–16:00 (typical afternoon mixing)',
      worstLabel: '06:00–09:30 & 19:00–22:00 (inversion peak)',
    };
  }
  const sorted = forecast.toSorted((a, b) => a.aqi - b.aqi);
  const first = sorted[0];
  const last = sorted.at(-1);
  if (!first || !last) {
    return {
      bestLabel: '13:00–16:00 (typical afternoon mixing)',
      worstLabel: '06:00–09:30 & 19:00–22:00 (inversion peak)',
    };
  }
  return {
    bestLabel: `${first.hourLabel} (AQI ~${first.aqi})`,
    worstLabel: `${last.hourLabel} (AQI ~${last.aqi})`,
  };
}
