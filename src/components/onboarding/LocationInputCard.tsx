import type { Translations } from '../../i18n/translations';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { CityLocalityInputs } from './CityLocalityInputs';

interface LocationInputCardProps {
  profile: HouseholdProfile;
  searchQuery: string;
  locating: boolean;
  geoError: string | null;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
  onSearchInput: (value: string) => void;
  onGeolocate: () => void;
}

/**
 * Input card for search, city, locality, and GPS auto-detection in onboarding.
 */
export function LocationInputCard({
  profile,
  searchQuery,
  locating,
  geoError,
  t,
  onChange,
  onSearchInput,
  onGeolocate,
}: LocationInputCardProps) {
  return (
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
          onChange={(e) => { onSearchInput(e.target.value); }}
          placeholder="e.g. Rohini Sector 13, New Delhi"
          className="w-full min-h-[44px] px-3 py-2 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        />
      </div>

      <CityLocalityInputs
        city={profile.location.city}
        locality={profile.location.locality}
        cityLabel={t.cityLabel}
        localityLabel={t.localityLabel}
        profile={profile}
        onChange={onChange}
      />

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
  );
}
