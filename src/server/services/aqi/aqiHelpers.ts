import { AQI_THRESHOLDS } from '../../../shared/constants';
import type {
  AirQualitySnapshot,
  DominantPollutant,
  ForecastPoint,
} from '../../../shared/schemas/aqi.schema';
import { mapNumericAqiToCategory } from '../../../shared/utils/aqiCategories';

/**
 * Resolved geographic coordinates and human-readable location label.
 */
export interface Coordinates {
  lat: number;
  lng: number;
  label: string;
}

const VALID_POLLUTANTS = new Set<string>(['pm25', 'pm10', 'no2', 'o3', 'co', 'so2']);

/**
 * Normalizes upstream pollutant identifiers into canonical DominantPollutant values.
 */
export function normalizeDominantPollutant(code = 'pm25'): DominantPollutant {
  const normalized = code.toLowerCase().replaceAll(/[^a-z0-9]/g, '');
  return VALID_POLLUTANTS.has(normalized) ? (normalized as DominantPollutant) : 'pm25';
}

/**
 * Detects whether an HTTP response indicates upstream quota exhaustion.
 */
export function isQuotaError(status: number, bodyText: string): boolean {
  return status === 429 || bodyText.includes('RESOURCE_EXHAUSTED');
}

/**
 * Clamps numeric AQI within the canonical 0..500 US-EPA range.
 */
export function clampAqiValue(value: number): number {
  return Math.max(AQI_THRESHOLDS.MIN, Math.min(AQI_THRESHOLDS.MAX, Math.round(value)));
}

/**
 * Normalizes raw forecast samples into typed ForecastPoint items marked with lower-pollution windows.
 */
export function buildForecastPoints(
  samples: { hourLabel: string; aqi: number }[],
): ForecastPoint[] {
  const minAqi = samples.reduce<number>(
    (min, point) => Math.min(min, point.aqi),
    AQI_THRESHOLDS.MAX,
  );
  return samples.map((point) => ({
    hourLabel: point.hourLabel,
    aqi: point.aqi,
    category: mapNumericAqiToCategory(point.aqi),
    isLowerPollutionWindow: point.aqi <= minAqi + AQI_THRESHOLDS.LOWER_POLLUTION_DELTA,
  }));
}

/**
 * Builds an offline conservative AQI snapshot when all upstream air-quality providers fail.
 */
export function buildConservativeAqiFallback(
  coords: Coordinates,
  quotaHit: boolean,
): AirQualitySnapshot {
  return {
    locationLabel: coords.label,
    lat: coords.lat,
    lng: coords.lng,
    aqi: AQI_THRESHOLDS.CONSERVATIVE_FALLBACK_AQI,
    category: 'unhealthy',
    dominantPollutant: 'pm25',
    pollutants: { pm25: 118, pm10: 192, no2: 46, o3: 34 },
    forecast: [
      { hourLabel: '07:00', aqi: 215, category: 'very_unhealthy', isLowerPollutionWindow: false },
      { hourLabel: '10:00', aqi: 185, category: 'unhealthy', isLowerPollutionWindow: false },
      { hourLabel: '13:00', aqi: 145, category: 'sensitive', isLowerPollutionWindow: true },
      { hourLabel: '16:00', aqi: 152, category: 'unhealthy', isLowerPollutionWindow: true },
      { hourLabel: '19:00', aqi: 205, category: 'very_unhealthy', isLowerPollutionWindow: false },
      { hourLabel: '22:00', aqi: 224, category: 'very_unhealthy', isLowerPollutionWindow: false },
    ],
    fetchedAt: new Date().toISOString(),
    source: 'Offline Conservative Estimate',
    isFallback: true,
    ...(quotaHit ? { mapsQuotaExceeded: true } : {}),
  };
}
