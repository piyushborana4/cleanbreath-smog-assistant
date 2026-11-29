import { useCallback, useEffect, useRef } from 'react';
import { TIMEOUTS_MS } from '../../shared/constants';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

interface PlanRefreshProps {
  profile: HouseholdProfile;
  fetchAqiForProfile: (target: HouseholdProfile, signal?: AbortSignal) => Promise<AirQualitySnapshot>;
  fetchPlanForProfile: (target: HouseholdProfile, aqi: AirQualitySnapshot, signal?: AbortSignal) => Promise<PersonalizedDailyPlan>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

/**
 * Handles debounced initial load, abort control, and refresh sequence for AQI + daily plan.
 */
export function usePlanRefresh({
  profile,
  fetchAqiForProfile,
  fetchPlanForProfile,
  setLoading,
  setError,
}: PlanRefreshProps) {
  const abortRef = useRef<AbortController | null>(null);
  const initializedRef = useRef(false);

  const refreshAqiAndPlan = useCallback(
    async (targetProfile: HouseholdProfile) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);

      try {
        const liveAqi = await fetchAqiForProfile(targetProfile, controller.signal);
        await fetchPlanForProfile(targetProfile, liveAqi, controller.signal);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Unable to refresh air quality plan.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [fetchAqiForProfile, fetchPlanForProfile, setError, setLoading],
  );

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const timer = window.setTimeout(() => {
      void refreshAqiAndPlan(profile);
    }, TIMEOUTS_MS.INITIAL_LOAD_DEBOUNCE);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [profile, refreshAqiAndPlan]);

  return { refreshAqiAndPlan };
}
