import type { Translations } from '../../i18n/translations';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { HouseholdGroupsChecklist } from './HouseholdGroupsChecklist';

interface OnboardingHouseholdStepProps {
  profile: HouseholdProfile;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
}

/**
 * Step 2 of OnboardingWizard: household sensitivities and size input.
 */
export function OnboardingHouseholdStep({ profile, t, onChange }: OnboardingHouseholdStepProps) {
  return (
    <section className="flex flex-col gap-6" aria-labelledby="step2-heading">
      <div className="flex flex-col gap-1">
        <h1
          id="step2-heading"
          className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.onboardingStep2Title}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.onboardingStep2Sub}
        </p>
      </div>

      <HouseholdGroupsChecklist profile={profile} onChange={onChange} />

      <div className="flex flex-col gap-1.5 max-w-[200px]">
        <label htmlFor="household-size" className="font-label text-[0.8125rem] font-medium">
          {t.householdSizeLabel}
        </label>
        <input
          id="household-size"
          type="number"
          min={1}
          max={20}
          value={profile.household.householdSize}
          onChange={(e) => {
            onChange({
              ...profile,
              household: {
                ...profile.household,
                householdSize: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
              },
            });
          }}
          className="tabular-nums min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        />
      </div>
    </section>
  );
}
