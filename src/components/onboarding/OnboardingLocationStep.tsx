import type { StationPreset } from '../../hooks/useOnboardingWizard';
import type { Translations } from '../../i18n/translations';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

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
 * Step 1 of OnboardingWizard: city/locality inputs, geolocation lookup,
 * and plain radio rows for nearby monitoring stations.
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

      <div className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="location-search"
            className="font-label text-[0.8125rem] font-medium text-light-on-surface dark:text-dark-on-surface"
          >
            Search city or locality (e.g. Rohini Sector 13, New Delhi)
          </label>
          <input
            id="location-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchInput(e.target.value)}
            placeholder="e.g. Rohini Sector 13, New Delhi"
            className="w-full min-h-[44px] px-3 py-2 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="city-input" className="font-label text-[0.8125rem] font-medium">
              {t.cityLabel}
            </label>
            <input
              id="city-input"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={profile.location.city}
              onChange={(e) =>
                onChange({
                  ...profile,
                  location: {
                    city: e.target.value,
                    locality: profile.location.locality,
                  },
                })
              }
              className="w-full min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="locality-input" className="font-label text-[0.8125rem] font-medium">
              {t.localityLabel}
            </label>
            <input
              id="locality-input"
              type="text"
              required
              minLength={1}
              maxLength={100}
              value={profile.location.locality}
              onChange={(e) =>
                onChange({
                  ...profile,
                  location: {
                    city: profile.location.city,
                    locality: e.target.value,
                  },
                })
              }
              className="w-full min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            />
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onGeolocate}
            disabled={locating}
            aria-describedby={geoError ? 'geo-error-msg' : undefined}
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-60"
          >
            {locating ? t.locating : t.useGps}
          </button>
        </div>

        {geoError && (
          <p
            id="geo-error-msg"
            role="status"
            className="font-label text-[0.875rem] font-medium text-light-caution dark:text-dark-caution"
          >
            {geoError}
          </p>
        )}
      </div>

      <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
        <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
          Nearby monitoring stations
        </legend>
        <div className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {displayPresets.map((preset, index) => {
            const selected =
              profile.location.locality.toLowerCase() === preset.locality.toLowerCase() &&
              profile.location.city.toLowerCase() === preset.city.toLowerCase();
            const radioId = `station-preset-${index}`;
            return (
              <div
                key={`${preset.locality}-${preset.city}`}
                className={`min-h-[44px] flex items-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container ${
                  selected
                    ? 'bg-light-secondary-container/40 dark:bg-dark-secondary-container/40'
                    : ''
                }`}
              >
                <input
                  id={radioId}
                  type="radio"
                  name="monitoring-station"
                  checked={selected}
                  onChange={() => onSelectStation(preset)}
                  className="ml-4 w-5 h-5 accent-light-primary dark:accent-dark-primary shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                />
                <label htmlFor={radioId} className="flex-1 min-w-0 p-4 pl-3 cursor-pointer">
                  <span className="block font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
                    {preset.locality}, {preset.city}
                  </span>
                  <span className="block font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {preset.meta}
                  </span>
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}
