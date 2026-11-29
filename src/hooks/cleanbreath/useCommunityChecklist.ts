import { useCallback, useState } from 'react';
import { fetchCommunityChecklist } from '../../services/apiClient';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { CommunityChecklist, CommunitySetting } from '../../shared/schemas/community.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

interface CommunityChecklistProps {
  profile: HouseholdProfile;
  aqi: AirQualitySnapshot | null;
  setError: (err: string | null) => void;
}

/**
 * Manages community checklist state, error isolation, and on-demand generation.
 */
export function useCommunityChecklist({ profile, aqi, setError }: CommunityChecklistProps) {
  const [checklist, setChecklist] = useState<CommunityChecklist | null>(null);
  const [communitySetting, setCommunitySetting] = useState<CommunitySetting>('apartment_society');
  const [checklistLoading, setChecklistLoading] = useState<boolean>(false);

  const generate = useCallback(
    async (setting: CommunitySetting, signal?: AbortSignal): Promise<CommunityChecklist | null> => {
      if (!aqi) return null;
      setChecklistLoading(true);
      try {
        const result = await fetchCommunityChecklist(
          {
            settingType: setting,
            locality: `${profile.location.locality}, ${profile.location.city}`,
            aqi: aqi.aqi,
            category: aqi.category,
            language: profile.language,
          },
          signal,
        );
        setChecklist(result);
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load community checklist.');
        return null;
      } finally {
        setChecklistLoading(false);
      }
    },
    [aqi, profile, setError],
  );

  const switchCommunitySetting = useCallback(
    async (nextSetting: CommunitySetting) => {
      setCommunitySetting(nextSetting);
      await generate(nextSetting);
    },
    [generate],
  );

  const ensureCommunityChecklist = useCallback(async () => {
    if (!aqi || checklistLoading) return;
    await generate(communitySetting);
  }, [aqi, checklistLoading, communitySetting, generate]);

  return {
    checklist,
    setChecklist,
    communitySetting,
    setCommunitySetting,
    checklistLoading,
    ensureCommunityChecklist,
    switchCommunitySetting,
  };
}
