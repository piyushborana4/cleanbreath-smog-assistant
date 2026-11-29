import { z } from 'zod';
import { EXTERNAL_ENDPOINTS, LIMITS } from '../../../shared/constants';
import type { AirQualitySnapshot } from '../../../shared/schemas/aqi.schema';
import { mapNumericAqiToCategory, pm25ToUsAqi } from '../../../shared/utils/aqiCategories';
import { withTimeoutAndRetry } from '../../utils/retry';
import { buildForecastPoints, clampAqiValue, type Coordinates } from './aqiHelpers';

const OpenMeteoAqiSchema = z.object({
  current: z
    .object({
      pm2_5: z.number().optional(),
      pm10: z.number().optional(),
      nitrogen_dioxide: z.number().optional(),
      ozone: z.number().optional(),
      us_aqi: z.number().optional(),
    })
    .optional(),
  hourly: z
    .object({
      time: z.array(z.string()).optional(),
      us_aqi: z.array(z.number().nullable()).optional(),
    })
    .optional(),
});

function roundPollutant(val: number): number {
  return Math.max(0, Math.round(val * 10) / 10);
}

function resolveDominantPollutant(pm25: number, no2: number): AirQualitySnapshot['dominantPollutant'] {
  if (pm25 >= 35) return 'pm25';
  return no2 > 80 ? 'no2' : 'pm25';
}

/**
 * Fetches live AQI and hourly forecast from Open-Meteo Air Quality API as key-free fallback.
 */
export async function fetchFromOpenMeteo(
  coords: Coordinates,
  fetchFn: typeof fetch,
  quotaHit: boolean,
): Promise<AirQualitySnapshot> {
  const url =
    `${EXTERNAL_ENDPOINTS.OPEN_METEO_AQI}?latitude=${coords.lat}&longitude=${coords.lng}` +
    '&current=pm10,pm2_5,nitrogen_dioxide,ozone,us_aqi&hourly=pm2_5,us_aqi&forecast_days=1&timezone=auto';

  const res = await withTimeoutAndRetry((signal) => fetchFn(url, { signal }));
  if (!res.ok) {
    throw new Error(`Open-Meteo AQI failed: ${res.status}`);
  }

  const parsed = OpenMeteoAqiSchema.safeParse(await res.json());
  const json = parsed.success ? parsed.data : {};
  const pm25 = roundPollutant(json.current?.pm2_5 ?? 35);
  const pm10 = roundPollutant(json.current?.pm10 ?? pm25 * 1.5);
  const no2 = roundPollutant(json.current?.nitrogen_dioxide ?? 28);
  const o3 = roundPollutant(json.current?.ozone ?? 42);
  const aqi = clampAqiValue(json.current?.us_aqi ?? pm25ToUsAqi(pm25));

  const times = json.hourly?.time ?? [];
  const hourlyAqi = json.hourly?.us_aqi ?? [];
  const sampled: { hourLabel: string; aqi: number }[] = [];

  for (let i = 0; i < times.length && sampled.length < LIMITS.MAX_FORECAST_POINTS; i += 3) {
    const val = clampAqiValue(hourlyAqi[i] ?? aqi);
    const slice = times[i]?.slice(11, 16);
    const label = slice && slice.length > 0 ? slice : `${String(i).padStart(2, '0')}:00`;
    sampled.push({ hourLabel: label, aqi: val });
  }

  return {
    locationLabel: coords.label,
    lat: coords.lat,
    lng: coords.lng,
    aqi,
    category: mapNumericAqiToCategory(aqi),
    dominantPollutant: resolveDominantPollutant(pm25, no2),
    pollutants: { pm25, pm10, no2, o3 },
    forecast: buildForecastPoints(sampled),
    fetchedAt: new Date().toISOString(),
    source: 'Open-Meteo Air Quality',
    isFallback: false,
    ...(quotaHit ? { mapsQuotaExceeded: true } : {}),
  };
}
