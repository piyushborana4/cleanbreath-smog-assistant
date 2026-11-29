import { z } from 'zod';
import { DEFAULT_LOCATION, EXTERNAL_ENDPOINTS, TEXT_LIMITS } from '../../../shared/constants';
import type { AqiQuery } from '../../../shared/schemas/aqi.schema';
import { withTimeoutAndRetry } from '../../utils/retry';
import { sanitizePlainText } from '../../utils/sanitize';
import { isQuotaError, type Coordinates } from './aqiHelpers';

const GoogleGeocodeSchema = z.object({
  results: z
    .array(
      z.object({
        formatted_address: z.string().optional(),
        geometry: z
          .object({
            location: z
              .object({
                lat: z.number().optional(),
                lng: z.number().optional(),
              })
              .optional(),
          })
          .optional(),
      }),
    )
    .optional(),
});

const OpenMeteoGeocodeSchema = z.object({
  results: z
    .array(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
        name: z.string(),
        country: z.string().optional(),
      }),
    )
    .optional(),
});

async function tryGoogleGeocode(
  searchQuery: string,
  mapsKey: string,
  fetchFn: typeof fetch,
): Promise<{ coords: Coordinates | null; quotaHit: boolean }> {
  try {
    const geocodeUrl = `${EXTERNAL_ENDPOINTS.GOOGLE_GEOCODE}?address=${encodeURIComponent(
      searchQuery,
    )}&key=${encodeURIComponent(mapsKey)}`;
    const res = await withTimeoutAndRetry((signal) =>
      fetchFn(geocodeUrl, {
        signal,
        headers: { 'X-Goog-Maps-Solution-ID': EXTERNAL_ENDPOINTS.GMP_ATTRIBUTION_HEADER },
      }),
    );

    if (!res.ok) {
      const errText = await res.text();
      return { coords: null, quotaHit: isQuotaError(res.status, errText) };
    }

    const parsed = GoogleGeocodeSchema.safeParse(await res.json());
    const first = parsed.success ? parsed.data.results?.[0] : undefined;
    const lat = first?.geometry?.location?.lat;
    const lng = first?.geometry?.location?.lng;
    if (lat !== undefined && lng !== undefined) {
      return {
        coords: {
          lat,
          lng,
          label: sanitizePlainText(
            [first?.formatted_address, searchQuery].find(Boolean) ?? searchQuery,
            TEXT_LIMITS.LOCATION_LABEL,
          ),
        },
        quotaHit: false,
      };
    }
    return { coords: null, quotaHit: false };
  } catch {
    return { coords: null, quotaHit: false };
  }
}

async function tryOpenMeteoGeocode(
  query: AqiQuery,
  fetchFn: typeof fetch,
): Promise<Coordinates | null> {
  const omName = [query.city, query.locality, DEFAULT_LOCATION.CITY].find(Boolean) ?? DEFAULT_LOCATION.CITY;
  const omGeoUrl = `${EXTERNAL_ENDPOINTS.OPEN_METEO_GEOCODE}?name=${encodeURIComponent(
    omName,
  )}&count=1&language=en&format=json`;
  const geoRes = await withTimeoutAndRetry((signal) => fetchFn(omGeoUrl, { signal }));
  if (!geoRes.ok) return null;

  const parsed = OpenMeteoGeocodeSchema.safeParse(await geoRes.json());
  const match = parsed.success ? parsed.data.results?.[0] : undefined;
  if (!match) return null;

  const countrySuffix = match.country ? `, ${match.country}` : '';
  const label = query.locality
    ? `${query.locality}, ${match.name}${countrySuffix}`
    : `${match.name}${countrySuffix}`;

  return {
    lat: match.latitude,
    lng: match.longitude,
    label: sanitizePlainText(label, TEXT_LIMITS.LOCATION_LABEL),
  };
}

/**
 * Resolves coordinates from explicit query lat/lng, Google Maps Geocoding,
 * Open-Meteo Geocoding fallback, or New Delhi NCR defaults.
 */
export async function resolveCoordinates(
  query: AqiQuery,
  mapsKey: string,
  fetchFn: typeof fetch,
): Promise<{ coords: Coordinates; quotaHit: boolean }> {
  if (typeof query.lat === 'number' && typeof query.lng === 'number') {
    const label =
      [query.locality, query.city].filter(Boolean).join(', ') ||
      `${query.lat.toFixed(2)}, ${query.lng.toFixed(2)}`;
    return {
      coords: {
        lat: query.lat,
        lng: query.lng,
        label: sanitizePlainText(label, TEXT_LIMITS.LOCATION_LABEL),
      },
      quotaHit: false,
    };
  }

  const searchQuery = [query.locality, query.city].filter(Boolean).join(', ') || DEFAULT_LOCATION.CITY;
  let quotaHit = false;

  if (mapsKey) {
    const googleResult = await tryGoogleGeocode(searchQuery, mapsKey, fetchFn);
    if (googleResult.coords) {
      return { coords: googleResult.coords, quotaHit: false };
    }
    quotaHit = googleResult.quotaHit;
  }

  const omCoords = await tryOpenMeteoGeocode(query, fetchFn);
  if (omCoords) {
    return { coords: omCoords, quotaHit };
  }

  return {
    coords: {
      lat: DEFAULT_LOCATION.LAT,
      lng: DEFAULT_LOCATION.LNG,
      label: sanitizePlainText(searchQuery, TEXT_LIMITS.LOCATION_LABEL),
    },
    quotaHit,
  };
}
