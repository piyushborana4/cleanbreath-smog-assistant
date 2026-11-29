import { useCallback, useState } from 'react';
import { fetchDailyPlan } from '../../services/apiClient';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

/**
 * Manages personalized daily smog action plan state and API fetching.
 */
export function useDailyPlan() {
  const [plan, setPlan] = useState<PersonalizedDailyPlan | null>(null);

  const fetchPlanForProfile = useCallback(
    async (
      targetProfile: HouseholdProfile,
      aqiSnapshot: AirQualitySnapshot,
      signal?: AbortSignal,
    ): Promise<PersonalizedDailyPlan> => {
      const dailyPlan = await fetchDailyPlan(
        { profile: targetProfile, aqi: aqiSnapshot },
        signal,
      );
      setPlan(dailyPlan);
      return dailyPlan;
    },
    [],
  );

  return {
    plan,
    setPlan,
    fetchPlanForProfile,
  };
}
