import { z } from 'zod';
import { EXTERNAL_ENDPOINTS, LIMITS, TIMEOUTS_MS } from '../../../shared/constants';
import type { AirQualitySnapshot, ForecastPoint } from '../../../shared/schemas/aqi.schema';
import { mapNumericAqiToCategory, pm25ToUsAqi } from '../../../shared/utils/aqiCategories';
import { withTimeoutAndRetry } from '../../utils/retry';
import {
  buildForecastPoints,
  clampAqiValue,
  isQuotaError,
  normalizeDominantPollutant,
  type Coordinates,
} from './aqiHelpers';

const GoogleCurrentSchema = z.object({
  indexes: z
    .array(
      z.object({
        code: z.string().optional(),
        aqi: z.number().optional(),
        dominantPollutant: z.string().optional(),
      }),
    )
    .optional(),
  pollutants: z
    .array(
      z.object({
        code: z.string().optional(),
        concentration: z.object({ value: z.number().optional() }).optional(),
      }),
    )
    .optional(),
});

const GoogleForecastSchema = z.object({
  hourlyForecasts: z
    .array(
      z.object({
        dateTime: z.string().optional(),
        indexes: z.array(z.object({ code: z.string().optional(), aqi: z.number().optional() })).optional(),
      }),
    )
    .optional(),
});

async function fetchGoogleHourlyForecast(
  coords: Coordinates,
  mapsKey: string,
  lang: 'en' | 'hi',
  fallbackAqi: number,
  fetchFn: typeof fetch,
): Promise<ForecastPoint[]> {
  const start = new Date(Date.now() + 60 * 60 * 1000);
  const end = new Date(start.getTime() + 18 * 60 * 60 * 1000);
  const forecastUrl = `${EXTERNAL_ENDPOINTS.GOOGLE_AQ_FORECAST}?key=${encodeURIComponent(mapsKey)}`;

  try {
    const fRes = await withTimeoutAndRetry(
      (signal) =>
        fetchFn(forecastUrl, {
          method: 'POST',
          signal,
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Maps-Solution-ID': EXTERNAL_ENDPOINTS.GMP_ATTRIBUTION_HEADER,
          },
          body: JSON.stringify({
            pageSize: LIMITS.MAX_FORECAST_POINTS,
            universalAqi: true,
            location: { latitude: coords.lat, longitude: coords.lng },
            period: { startTime: start.toISOString(), endTime: end.toISOString() },
            languageCode: lang,
          }),
        }),
      { timeoutMs: TIMEOUTS_MS.AQI_FORECAST, retries: LIMITS.RETRY_SINGLE_ATTEMPT },
    );

    if (!fRes.ok) return [];
    const parsed = GoogleForecastSchema.safeParse(await fRes.json());
    if (!parsed.success) return [];

    const samples = (parsed.data.hourlyForecasts ?? [])
      .slice(0, LIMITS.MAX_FORECAST_POINTS)
      .map((entry) => {
        const dt = entry.dateTime ? new Date(entry.dateTime) : new Date();
        return {
          hourLabel: `${dt.toISOString().slice(11, 16)} UTC`,
          aqi: clampAqiValue(entry.indexes?.[0]?.aqi ?? fallbackAqi),
        };
      });
    return buildForecastPoints(samples);
  } catch {
    return [];
  }
}

/**
 * Fetches live AQI and hourly forecast from Google Maps Air Quality API.
 */
export async function fetchFromGoogleMapsAirQuality(
  coords: Coordinates,
  mapsKey: string,
  lang: 'en' | 'hi',
  fetchFn: typeof fetch,
): Promise<{ snapshot: AirQualitySnapshot | null; quotaHit: boolean }> {
  const currentUrl = `${EXTERNAL_ENDPOINTS.GOOGLE_AQ_CURRENT}?key=${encodeURIComponent(mapsKey)}`;
  const currentRes = await withTimeoutAndRetry((signal) =>
    fetchFn(currentUrl, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Maps-Solution-ID': EXTERNAL_ENDPOINTS.GMP_ATTRIBUTION_HEADER,
      },
      body: JSON.stringify({
        universalAqi: true,
        location: { latitude: coords.lat, longitude: coords.lng },
        extraComputations: ['LOCAL_AQI', 'POLLUTANT_CONCENTRATION'],
        languageCode: lang,
      }),
    }),
  );

  if (!currentRes.ok) {
    const errText = await currentRes.text();
    return { snapshot: null, quotaHit: isQuotaError(currentRes.status, errText) };
  }

  const parsed = GoogleCurrentSchema.safeParse(await currentRes.json());
  const currentData = parsed.success ? parsed.data : {};
  const usIndex =
    currentData.indexes?.find((i) => i.code === 'usa_epa') ?? currentData.indexes?.[0];
  const pollutantMap = new Map<string, number>();

  for (const pollutant of currentData.pollutants ?? []) {
    const val = pollutant.concentration?.value;
    if (pollutant.code && typeof val === 'number') {
      pollutantMap.set(pollutant.code.toLowerCase(), Math.max(0, Math.round(val * 10) / 10));
    }
  }

  const pm25 = pollutantMap.get('pm25') ?? 0;
  const aqiValue =
    typeof usIndex?.aqi === 'number' ? clampAqiValue(usIndex.aqi) : pm25ToUsAqi(pm25);
  const forecast = await fetchGoogleHourlyForecast(coords, mapsKey, lang, aqiValue, fetchFn);

  return {
    quotaHit: false,
    snapshot: {
      locationLabel: coords.label,
      lat: coords.lat,
      lng: coords.lng,
      aqi: aqiValue,
      category: mapNumericAqiToCategory(aqiValue),
      dominantPollutant: normalizeDominantPollutant(usIndex?.dominantPollutant),
      pollutants: {
        pm25,
        pm10: pollutantMap.get('pm10') ?? Math.round(pm25 * 1.45),
        no2: pollutantMap.get('no2') ?? 24,
        o3: pollutantMap.get('o3') ?? 32,
      },
      forecast,
      fetchedAt: new Date().toISOString(),
      source: 'Google Maps Air Quality API',
      isFallback: false,
    },
  };
}
