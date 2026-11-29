import type { AirQualitySnapshot, AqiQuery } from '../../shared/schemas/aqi.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { getLiveAirQuality } from '../services/aqiService';

/**
 * Resolves authoritative server-side AQI for a household profile using either
 * an injected test fetcher or the live cached AQI service.
 */
export async function resolveServerAqiForProfile(
  profile: HouseholdProfile,
  fetchAirQuality: ((query: AqiQuery) => Promise<AirQualitySnapshot>) | undefined,
  googleMapsApiKey: string | undefined,
): Promise<AirQualitySnapshot> {
  const query: AqiQuery = {
    city: profile.location.city,
    locality: profile.location.locality,
    lang: profile.language,
    ...(profile.location.lat === undefined ? {} : { lat: profile.location.lat }),
    ...(profile.location.lng === undefined ? {} : { lng: profile.location.lng }),
  };

  if (fetchAirQuality) {
    return fetchAirQuality(query);
  }
  return getLiveAirQuality(
    query,
    googleMapsApiKey === undefined ? {} : { googleMapsApiKey },
  );
}
