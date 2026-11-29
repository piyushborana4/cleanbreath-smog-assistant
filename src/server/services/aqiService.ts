import { CACHE_TTL_MS, DEFAULT_LOCATION, LIMITS, TEXT_LIMITS } from '../../shared/constants';
import type { AirQualitySnapshot, AqiQuery } from '../../shared/schemas/aqi.schema';
import { TtlCache } from '../utils/cache';
import { sanitizePlainText } from '../utils/sanitize';
import { buildConservativeAqiFallback, type Coordinates } from './aqi/aqiHelpers';
import { resolveCoordinates } from './aqi/geocoding';
import { fetchFromGoogleMapsAirQuality } from './aqi/googleAirQualityProvider';
import { fetchFromOpenMeteo } from './aqi/openMeteoProvider';

/**
 * Dependency overrides for testing `getLiveAirQuality` without live network calls.
 */
export interface AqiServiceDeps {
  googleMapsApiKey?: string;
  fetchFn?: typeof fetch;
  cache?: TtlCache<AirQualitySnapshot>;
}

const defaultAqiCache = new TtlCache<AirQualitySnapshot>(
  CACHE_TTL_MS.AQI,
  LIMITS.AQI_CACHE_MAX_ENTRIES,
);

function buildAqiCacheKey(query: AqiQuery): string {
  return typeof query.lat === 'number' && typeof query.lng === 'number' ? `geo:${query.lat.toFixed(2)},${query.lng.toFixed(2)}:${query.lang}` : `loc:${(query.city ?? '').toLowerCase()}:${(query.locality ?? '').toLowerCase()}:${query.lang}`;
}

/**
 * Retrieves live AQI + pollutants + forecast for a query, with 12-minute TTL caching
 * and automatic fallback if upstream air quality providers are unavailable.
 */
export async function getLiveAirQuality(
  query: AqiQuery,
  deps: AqiServiceDeps = {},
): Promise<AirQualitySnapshot> {
  const cache = deps.cache ?? defaultAqiCache;
  const fetchFn = deps.fetchFn ?? fetch;
  const mapsKey = (deps.googleMapsApiKey ?? '').trim();

  const cacheKey = buildAqiCacheKey(query);
  const cached = cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  let coords: Coordinates = {
    lat: query.lat ?? DEFAULT_LOCATION.LAT,
    lng: query.lng ?? DEFAULT_LOCATION.LNG,
    label: sanitizePlainText(
      [query.locality, query.city].filter(Boolean).join(', ') || DEFAULT_LOCATION.CITY,
      TEXT_LIMITS.LOCATION_LABEL,
    ),
  };
  let quotaHit = false;

  try {
    const resolved = await resolveCoordinates(query, mapsKey, fetchFn);
    coords = resolved.coords;
    quotaHit = resolved.quotaHit;

    if (mapsKey && !quotaHit) {
      const mapsResult = await fetchFromGoogleMapsAirQuality(
        coords,
        mapsKey,
        query.lang,
        fetchFn,
      );
      if (mapsResult.quotaHit) {
        quotaHit = true;
      }
      if (mapsResult.snapshot) {
        cache.set(cacheKey, mapsResult.snapshot);
        return mapsResult.snapshot;
      }
    }

    const openMeteoSnapshot = await fetchFromOpenMeteo(coords, fetchFn, quotaHit);
    cache.set(cacheKey, openMeteoSnapshot);
    return openMeteoSnapshot;
  } catch {
    return buildConservativeAqiFallback(coords, quotaHit);
  }
}
