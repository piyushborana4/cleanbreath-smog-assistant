import { useEffect, useState } from 'react';
import { DEFAULT_LOCATION, STORAGE_KEYS } from '../../shared/constants';
import {
  HouseholdProfileSchema,
  type HouseholdProfile,
} from '../../shared/schemas/profile.schema';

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

/**
 * Loads profile from localStorage with fallback to default profile.
 */
export function loadSavedProfile(): HouseholdProfile {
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
 * Manages persisted household profile in localStorage.
 */
export function useProfileStorage() {
  const [profile, setProfile] = useState<HouseholdProfile>(loadSavedProfile);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  return { profile, setProfile };
}
