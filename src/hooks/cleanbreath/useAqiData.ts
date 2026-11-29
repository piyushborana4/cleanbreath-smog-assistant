import { useCallback, useState } from 'react';
import { fetchLiveAqi } from '../../services/apiClient';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

/**
 * Manages live AQI snapshot state and API fetching.
 */
export function useAqiData() {
  const [aqi, setAqi] = useState<AirQualitySnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAqiForProfile = useCallback(
    async (targetProfile: HouseholdProfile, signal?: AbortSignal): Promise<AirQualitySnapshot> => {
      const liveAqi = await fetchLiveAqi(
        {
          city: targetProfile.location.city,
          locality: targetProfile.location.locality,
          lang: targetProfile.language,
          ...(targetProfile.location.lat === undefined ? {} : { lat: targetProfile.location.lat }),
          ...(targetProfile.location.lng === undefined ? {} : { lng: targetProfile.location.lng }),
        },
        signal,
      );
      setAqi(liveAqi);
      return liveAqi;
    },
    [],
  );

  return {
    aqi,
    setAqi,
    loading,
    setLoading,
    error,
    setError,
    fetchAqiForProfile,
  };
}
