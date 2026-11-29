import type { Translations } from '../../i18n/translations';
import type {
  BudgetLevel,
  CommuteMode,
  HomeType,
  HouseholdProfile,
} from '../../shared/schemas/profile.schema';

interface OnboardingLifestyleStepProps {
  profile: HouseholdProfile;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
}

const COMMUTE_OPTIONS: ReadonlyArray<[CommuteMode, string]> = [
  ['walk_cycle', 'Walk / Cycle'],
  ['public_transit', 'Metro / Bus'],
  ['two_wheeler', 'Two-Wheeler'],
  ['carpool', 'Carpool'],
  ['car_solo', 'Car / Cab'],
  ['work_from_home', 'Work From Home'],
];

const HOME_OPTIONS: ReadonlyArray<[HomeType, string]> = [
  ['apartment_high_rise', 'Apartment (High-Rise)'],
  ['apartment_low_rise', 'Low-Rise / Ground Floor'],
  ['independent_house', 'Independent House'],
  ['shared_housing', 'Shared Housing'],
];

const BUDGET_OPTIONS: ReadonlyArray<[BudgetLevel, string]> = [
  ['low', 'Free / Low cost'],
  ['medium', 'Moderate'],
  ['flexible', 'Premium / Flexible'],
];

/**
 * Step 3 of OnboardingWizard: plain radio rows for commute mode,
 * home type, air purifier ownership, and budget tier.
 */
export function OnboardingLifestyleStep({ profile, t, onChange }: OnboardingLifestyleStepProps) {
  const rowListClass =
    'rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden';

  const rowLabelClass =
    'min-h-[44px] px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-body text-[1rem] text-light-on-surface dark:text-dark-on-surface';

  const radioClass =
    'w-5 h-5 accent-light-primary dark:accent-dark-primary shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary';

  return (
    <section className="flex flex-col gap-6" aria-labelledby="step3-heading">
      <div className="flex flex-col gap-1">
        <h1
          id="step3-heading"
          className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.onboardingStep3Title}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.onboardingStep3Sub}
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
          <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
            Primary commute
          </legend>
          <div className={rowListClass}>
            {COMMUTE_OPTIONS.map(([value, label]) => (
              <label key={value} className={rowLabelClass}>
                <input
                  type="radio"
                  name="commute-mode"
                  checked={profile.commuteMode === value}
                  onChange={() => onChange({ ...profile, commuteMode: value })}
                  className={radioClass}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
          <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
            Home type
          </legend>
          <div className={rowListClass}>
            {HOME_OPTIONS.map(([value, label]) => (
              <label key={value} className={rowLabelClass}>
                <input
                  type="radio"
                  name="home-type"
                  checked={profile.homeType === value}
                  onChange={() => onChange({ ...profile, homeType: value })}
                  className={radioClass}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
          <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
            Air purifier at home?
          </legend>
          <div className={rowListClass}>
            <label className={rowLabelClass}>
              <input
                type="radio"
                name="air-purifier"
                checked={profile.ownsAirPurifier}
                onChange={() => onChange({ ...profile, ownsAirPurifier: true })}
                className={radioClass}
              />
              <span>Yes, I have one</span>
            </label>
            <label className={rowLabelClass}>
              <input
                type="radio"
                name="air-purifier"
                checked={!profile.ownsAirPurifier}
                onChange={() => onChange({ ...profile, ownsAirPurifier: false })}
                className={radioClass}
              />
              <span>No purifier</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
          <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
            Preferred budget for air hacks
          </legend>
          <div className={rowListClass}>
            {BUDGET_OPTIONS.map(([value, label]) => (
              <label key={value} className={rowLabelClass}>
                <input
                  type="radio"
                  name="budget-level"
                  checked={profile.budgetLevel === value}
                  onChange={() => onChange({ ...profile, budgetLevel: value })}
                  className={radioClass}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
