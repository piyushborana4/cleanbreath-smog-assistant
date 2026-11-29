import { useCallback } from 'react';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { useAqiData } from './cleanbreath/useAqiData';
import { useCommunityChecklist } from './cleanbreath/useCommunityChecklist';
import { useDailyPlan } from './cleanbreath/useDailyPlan';
import { usePlanRefresh } from './cleanbreath/usePlanRefresh';
import { DEFAULT_PROFILE, useProfileStorage } from './cleanbreath/useProfileStorage';
import { useCleanBreathAuth } from './useCleanBreathAuth';

export { DEFAULT_PROFILE };

/**
 * Primary CleanBreath orchestration hook combining profile storage,
 * live AQI, daily plan, on-demand community checklist, and cloud auth.
 */
export function useCleanBreath() {
  const { profile, setProfile } = useProfileStorage();
  const { aqi, loading, error, setError, setLoading, fetchAqiForProfile } = useAqiData();
  const { plan, fetchPlanForProfile } = useDailyPlan();
  const {
    checklist,
    communitySetting,
    checklistLoading,
    ensureCommunityChecklist,
    switchCommunitySetting,
  } = useCommunityChecklist({ profile, aqi, setError });

  const { refreshAqiAndPlan } = usePlanRefresh({
    profile,
    fetchAqiForProfile,
    fetchPlanForProfile,
    setLoading,
    setError,
  });

  const toggleLanguage = useCallback(() => {
    setProfile((prev) => {
      const nextLang = prev.language === 'en' ? 'hi' : 'en';
      const updated: HouseholdProfile = { ...prev, language: nextLang };
      void refreshAqiAndPlan(updated);
      return updated;
    });
  }, [refreshAqiAndPlan, setProfile]);

  const authState = useCleanBreathAuth(profile, aqi, plan, checklist);

  return {
    profile,
    setProfile,
    aqi,
    plan,
    checklist,
    communitySetting,
    loading,
    checklistLoading,
    error,
    ...authState,
    refreshAqiAndPlan,
    ensureCommunityChecklist,
    switchCommunitySetting,
    toggleLanguage,
  };
}
