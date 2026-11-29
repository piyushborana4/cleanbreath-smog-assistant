import type { StationPreset } from '../../hooks/useOnboardingWizard';
import type { Translations } from '../../i18n/translations';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { LocationInputCard } from './LocationInputCard';
import { StationPresetList } from './StationPresetList';

interface OnboardingLocationStepProps {
  profile: HouseholdProfile;
  searchQuery: string;
  locating: boolean;
  geoError: string | null;
  displayPresets: readonly StationPreset[];
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
  onSearchInput: (value: string) => void;
  onGeolocate: () => void;
  onSelectStation: (preset: StationPreset) => void;
}

/**
 * Step 1 of OnboardingWizard: location inputs, GPS lookup, and nearby station presets.
 */
export function OnboardingLocationStep({
  profile,
  searchQuery,
  locating,
  geoError,
  displayPresets,
  t,
  onChange,
  onSearchInput,
  onGeolocate,
  onSelectStation,
}: OnboardingLocationStepProps) {
  return (
    <section className="flex flex-col gap-6" aria-labelledby="step1-heading">
      <div className="flex flex-col gap-1">
        <h1
          id="step1-heading"
          className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.onboardingStep1Title}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.onboardingStep1Sub}
        </p>
      </div>

      <LocationInputCard
        profile={profile}
        searchQuery={searchQuery}
        locating={locating}
        geoError={geoError}
        t={t}
        onChange={onChange}
        onSearchInput={onSearchInput}
        onGeolocate={onGeolocate}
      />

      <StationPresetList
        presets={displayPresets}
        selectedLocation={profile.location}
        onSelectStation={onSelectStation}
      />
    </section>
  );
}
