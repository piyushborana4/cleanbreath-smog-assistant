import { TEXT_LIMITS } from '../../shared/constants';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

interface CityLocalityInputsProps {
  city: string;
  locality: string;
  cityLabel: string;
  localityLabel: string;
  profile: HouseholdProfile;
  onChange: (next: HouseholdProfile) => void;
}

/**
 * City and Locality text inputs for onboarding.
 */
export function CityLocalityInputs({
  city,
  locality,
  cityLabel,
  localityLabel,
  profile,
  onChange,
}: CityLocalityInputsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="city-input" className="font-label text-[0.8125rem] font-medium">
          {cityLabel}
        </label>
        <input
          id="city-input"
          type="text"
          required
          minLength={2}
          maxLength={TEXT_LIMITS.CITY}
          value={city}
          onChange={(e) => {
            onChange({
              ...profile,
              location: { city: e.target.value, locality: profile.location.locality },
            });
          }}
          className="w-full min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="locality-input" className="font-label text-[0.8125rem] font-medium">
          {localityLabel}
        </label>
        <input
          id="locality-input"
          type="text"
          required
          minLength={1}
          maxLength={TEXT_LIMITS.LOCALITY}
          value={locality}
          onChange={(e) => {
            onChange({
              ...profile,
              location: { city: profile.location.city, locality: e.target.value },
            });
          }}
          className="w-full min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        />
      </div>
    </div>
  );
}
