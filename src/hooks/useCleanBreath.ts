import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCommunityChecklist, fetchDailyPlan, fetchLiveAqi } from '../services/apiClient';
import { DEFAULT_LOCATION, STORAGE_KEYS, TIMEOUTS_MS } from '../shared/constants';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { CommunityChecklist, CommunitySetting } from '../shared/schemas/community.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import {
  HouseholdProfileSchema,
  type HouseholdProfile,
} from '../shared/schemas/profile.schema';
import { useCleanBreathAuth } from './useCleanBreathAuth';

/**
 * Default New Delhi household profile used before onboarding customization.
 */
export const DEFAULT_PROFILE: HouseholdProfile = {
  location: {
    city: DEFAULT_LOCATION.CITY,
    locality: DEFAULT_LOCATION.LOCALITY,
  },
  household: {
    householdSize: 4,
    hasChildren: true,
    hasElderly: true,
    hasRespiratorySensitivity: false,
    hasPets: false,
  },
  commuteMode: 'public_transit',
  homeType: 'apartment_high_rise',
  ownsAirPurifier: false,
  budgetLevel: 'low',
  language: 'en',
};

function loadSavedProfile(): HouseholdProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const merged: unknown = { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as object) };
    const parsed = HouseholdProfileSchema.safeParse(merged);
    return parsed.success ? parsed.data : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

/**
 * Primary CleanBreath data orchestration hook combining persisted profile,
 * live AQI + personalized plan fetching, language switching, and Firebase cloud state.
 */
export function useCleanBreath() {
  const [profile, setProfile] = useState<HouseholdProfile>(loadSavedProfile);
  const [aqi, setAqi] = useState<AirQualitySnapshot | null>(null);
  const [plan, setPlan] = useState<PersonalizedDailyPlan | null>(null);
  const [checklist, setChecklist] = useState<CommunityChecklist | null>(null);
  const [communitySetting, setCommunitySetting] = useState<CommunitySetting>('apartment_society');
  const [loading, setLoading] = useState<boolean>(false);
  const [checklistLoading, setChecklistLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  const refreshAqiAndPlan = useCallback(
    async (targetProfile: HouseholdProfile, setting: CommunitySetting = communitySetting) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const liveAqi = await fetchLiveAqi(
          {
            city: targetProfile.location.city,
            locality: targetProfile.location.locality,
            lang: targetProfile.language,
            ...(targetProfile.location.lat === undefined ? {} : { lat: targetProfile.location.lat }),
            ...(targetProfile.location.lng === undefined ? {} : { lng: targetProfile.location.lng }),
          },
          controller.signal,
        );
        setAqi(liveAqi);

        const [dailyPlan, commChecklist] = await Promise.all([
          fetchDailyPlan({ profile: targetProfile, aqi: liveAqi }, controller.signal),
          fetchCommunityChecklist(
            {
              settingType: setting,
              locality: `${targetProfile.location.locality}, ${targetProfile.location.city}`,
              aqi: liveAqi.aqi,
              category: liveAqi.category,
              language: targetProfile.language,
            },
            controller.signal,
          ),
        ]);

        setPlan(dailyPlan);
        setChecklist(commChecklist);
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
    [communitySetting],
  );

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const timer = window.setTimeout(() => {
      void refreshAqiAndPlan(profile, communitySetting);
    }, TIMEOUTS_MS.INITIAL_LOAD_DEBOUNCE);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [communitySetting, profile, refreshAqiAndPlan]);

  const switchCommunitySetting = useCallback(
    async (nextSetting: CommunitySetting) => {
      setCommunitySetting(nextSetting);
      if (!aqi) return;
      setChecklistLoading(true);
      try {
        const nextChecklist = await fetchCommunityChecklist({
          settingType: nextSetting,
          locality: `${profile.location.locality}, ${profile.location.city}`,
          aqi: aqi.aqi,
          category: aqi.category,
          language: profile.language,
        });
        setChecklist(nextChecklist);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load community checklist.');
      } finally {
        setChecklistLoading(false);
      }
    },
    [aqi, profile.language, profile.location.city, profile.location.locality],
  );

  const toggleLanguage = useCallback(() => {
    setProfile((prev) => {
      const nextLang = prev.language === 'en' ? 'hi' : 'en';
      const updated: HouseholdProfile = { ...prev, language: nextLang };
      void refreshAqiAndPlan(updated, communitySetting);
      return updated;
    });
  }, [communitySetting, refreshAqiAndPlan]);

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
    switchCommunitySetting,
    toggleLanguage,
  };
}
