import type { Translations } from '../../i18n/translations';
import type {
  BudgetLevel,
  CommuteMode,
  HomeType,
  HouseholdProfile,
} from '../../shared/schemas/profile.schema';
import { LifestyleRadioGroup } from './LifestyleRadioGroup';

interface OnboardingLifestyleStepProps {
  profile: HouseholdProfile;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
}

const COMMUTE_OPTIONS: readonly { value: CommuteMode; label: string }[] = [
  { value: 'walk_cycle', label: 'Walk / Cycle' },
  { value: 'public_transit', label: 'Metro / Bus' },
  { value: 'two_wheeler', label: 'Two-Wheeler' },
  { value: 'carpool', label: 'Carpool' },
  { value: 'car_solo', label: 'Car / Cab' },
  { value: 'work_from_home', label: 'Work From Home' },
];

const HOME_OPTIONS: readonly { value: HomeType; label: string }[] = [
  { value: 'apartment_high_rise', label: 'Apartment (High-Rise)' },
  { value: 'apartment_low_rise', label: 'Low-Rise / Ground Floor' },
  { value: 'independent_house', label: 'Independent House' },
  { value: 'shared_housing', label: 'Shared Housing' },
];

const PURIFIER_OPTIONS: readonly { value: 'yes' | 'no'; label: string }[] = [
  { value: 'yes', label: 'Yes, I have one' },
  { value: 'no', label: 'No purifier' },
];

const BUDGET_OPTIONS: readonly { value: BudgetLevel; label: string }[] = [
  { value: 'low', label: 'Free / Low cost' },
  { value: 'medium', label: 'Moderate' },
  { value: 'flexible', label: 'Premium / Flexible' },
];

/**
 * Step 3 of OnboardingWizard: plain radio rows for commute mode,
 * home type, air purifier ownership, and budget tier.
 */
export function OnboardingLifestyleStep({ profile, t, onChange }: OnboardingLifestyleStepProps) {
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
        <LifestyleRadioGroup
          legend="Primary commute"
          name="commute-mode"
          selectedValue={profile.commuteMode}
          options={COMMUTE_OPTIONS}
          onSelect={(commuteMode) => { onChange({ ...profile, commuteMode }); }}
        />

        <LifestyleRadioGroup
          legend="Home type"
          name="home-type"
          selectedValue={profile.homeType}
          options={HOME_OPTIONS}
          onSelect={(homeType) => { onChange({ ...profile, homeType }); }}
        />

        <LifestyleRadioGroup
          legend="Air purifier at home?"
          name="air-purifier"
          selectedValue={profile.ownsAirPurifier ? 'yes' : 'no'}
          options={PURIFIER_OPTIONS}
          onSelect={(choice) => { onChange({ ...profile, ownsAirPurifier: choice === 'yes' }); }}
        />

        <LifestyleRadioGroup
          legend="Preferred budget for air hacks"
          name="budget-level"
          selectedValue={profile.budgetLevel}
          options={BUDGET_OPTIONS}
          onSelect={(budgetLevel) => { onChange({ ...profile, budgetLevel }); }}
        />
      </div>
    </section>
  );
}
