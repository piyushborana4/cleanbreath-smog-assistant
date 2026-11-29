import type { Translations } from '../../i18n/translations';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { LifestyleRadioGroup } from './LifestyleRadioGroup';
import {
  BUDGET_OPTIONS,
  COMMUTE_OPTIONS,
  HOME_OPTIONS,
  PURIFIER_OPTIONS,
} from './lifestyleOptions';

interface OnboardingLifestyleStepProps {
  profile: HouseholdProfile;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
}

/**
 * Step 3 of OnboardingWizard: commute mode, home type, purifier, and budget options.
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
