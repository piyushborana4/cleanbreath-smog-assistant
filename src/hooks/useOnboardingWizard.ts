import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { TEXT_LIMITS, TIMEOUTS_MS } from '../shared/constants';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';

/**
 * Nearby DPCC / UPPCB / HSPCB air quality station preset shown during onboarding.
 */
export interface StationPreset {
  locality: string;
  city: string;
  meta: string;
}

/**
 * Representative Delhi NCR air quality monitoring presets.
 */
export const STATION_PRESETS: readonly StationPreset[] = [
  {
    locality: 'Rohini Sector 13',
    city: 'New Delhi',
    meta: 'DPCC Station · Delhi NCR',
  },
  {
    locality: 'Indirapuram',
    city: 'Ghaziabad',
    meta: 'UPPCB Station · East NCR',
  },
  {
    locality: 'Sector 56',
    city: 'Gurugram',
    meta: 'HSPCB Station · South NCR',
  },
];

/**
 * Accessible progress labels for the 3-step onboarding wizard.
 */
export const STEP_LABELS: Record<1 | 2 | 3, string> = {
  1: 'Step 1 of 3 · Neighbourhood',
  2: 'Step 2 of 3 · Household',
  3: 'Step 3 of 3 · Lifestyle',
};

function parseLocationSearch(value: string, currentCity: string): HouseholdProfile['location'] | null {
  const parts = value
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const firstPart = parts[0] ?? '';
  if (parts.length >= 2 && firstPart) {
    return {
      locality: firstPart.slice(0, TEXT_LIMITS.LOCALITY),
      city: parts.slice(1).join(', ').slice(0, TEXT_LIMITS.CITY),
    };
  }
  if (parts.length === 1 && firstPart.length >= 2) {
    return {
      locality: firstPart.slice(0, TEXT_LIMITS.LOCALITY),
      city: currentCity,
    };
  }
  return null;
}

function filterPresets(
  searchQuery: string,
  profileLocation: HouseholdProfile['location'],
): readonly StationPreset[] {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return STATION_PRESETS;
  const activeFull = `${profileLocation.locality}, ${profileLocation.city}`.toLowerCase();
  const filtered = STATION_PRESETS.filter((preset) => {
    const full = `${preset.locality}, ${preset.city}`.toLowerCase();
    return (
      full.includes(q) ||
      preset.locality.toLowerCase().includes(q) ||
      preset.city.toLowerCase().includes(q) ||
      full === activeFull
    );
  });
  return filtered.length > 0 ? filtered : STATION_PRESETS;
}

function requestBrowserCoordinates(
  profile: HouseholdProfile,
  onSuccess: (updated: HouseholdProfile, query: string) => void,
  onError: (msg: string) => void,
): void {
  const nav: Partial<Navigator> = navigator;
  const geo = nav.geolocation;
  if (!geo) {
    onError('Browser geolocation is unavailable.');
    return;
  }
  geo.getCurrentPosition(
    (pos) => {
      const updated: HouseholdProfile = {
        ...profile,
        location: {
          ...profile.location,
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          locality: 'Current GPS Area',
        },
      };
      onSuccess(updated, `Current GPS Area, ${updated.location.city}`);
    },
    () => { onError('Location permission denied. Choose a station or enter your city below.'); },
    { timeout: TIMEOUTS_MS.GEOLOCATION },
  );
}

/**
 * Encapsulates multi-step onboarding state, geolocation lookup, station preset filtering,
 * and focus management when advancing steps.
 */
export function useOnboardingWizard(
  profile: HouseholdProfile,
  onChange: (next: HouseholdProfile) => void,
  onSubmit: (profile: HouseholdProfile) => void,
) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [searchQuery, setSearchQuery] = useState(
    `${profile.location.locality}, ${profile.location.city}`,
  );
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const isFirstStepRender = useRef(true);

  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false;
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById('main-content')?.focus();
    });
    return () => { window.cancelAnimationFrame(frame); };
  }, [step]);

  const handleGeolocate = () => {
    setLocating(true);
    setGeoError(null);
    requestBrowserCoordinates(
      profile,
      (updated, nextQuery) => {
        setSearchQuery(nextQuery);
        onChange(updated);
        setLocating(false);
      },
      (msg) => {
        setGeoError(msg);
        setLocating(false);
      },
    );
  };

  const handleSelectStation = (preset: StationPreset) => {
    setGeoError(null);
    setSearchQuery(`${preset.locality}, ${preset.city}`);
    onChange({ ...profile, location: { city: preset.city, locality: preset.locality } });
  };

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    const nextLocation = parseLocationSearch(value, profile.location.city);
    if (nextLocation) {
      onChange({ ...profile, location: nextLocation });
    }
  };

  const handleFormSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 3) {
      setStep((s) => (s + 1) as 1 | 2 | 3);
      return;
    }
    onSubmit(profile);
  };

  const displayPresets = useMemo(
    () => filterPresets(searchQuery, profile.location),
    [profile.location, searchQuery],
  );

  return {
    step,
    setStep,
    searchQuery,
    locating,
    geoError,
    displayPresets,
    handleGeolocate,
    handleSelectStation,
    handleSearchInput,
    handleFormSubmit,
  };
}
