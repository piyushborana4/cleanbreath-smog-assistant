import type { Translations } from '../../i18n/translations';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

interface OnboardingHouseholdStepProps {
  profile: HouseholdProfile;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
}

const HOUSEHOLD_GROUPS = [
  {
    field: 'hasChildren',
    title: 'Kids (under 12)',
    sub: 'Stricter outdoor play limits',
  },
  {
    field: 'hasElderly',
    title: 'Elderly (65+)',
    sub: 'Morning walk timing alerts',
  },
  {
    field: 'hasRespiratorySensitivity',
    title: 'Asthma or breathing care',
    sub: 'Bedroom air and early warnings',
  },
  {
    field: 'hasPets',
    title: 'Pets at home',
    sub: 'Pet-safe ventilation and walks',
  },
] as const;

/**
 * Step 2 of OnboardingWizard: plain checkbox rows for household sensitivities and size input.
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

      <fieldset className="border-0 p-0 m-0">
        <legend className="sr-only">Household vulnerability groups</legend>
        <div className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {HOUSEHOLD_GROUPS.map((item) => {
            const active = profile.household[item.field];
            const inputId = `household-${item.field}`;
            return (
              <div
                key={item.field}
                className="min-h-[44px] flex items-start hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    onChange({
                      ...profile,
                      household: {
                        ...profile.household,
                        [item.field]: !active,
                      },
                    })
                  }
                  className="ml-4 mt-5 w-5 h-5 rounded-[4px] accent-light-primary dark:accent-dark-primary shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                />
                <label htmlFor={inputId} className="flex-1 min-w-0 p-4 pl-3 cursor-pointer">
                  <span className="block font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </span>
                  <span className="block font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.sub}
                  </span>
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>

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
          onChange={(e) =>
            onChange({
              ...profile,
              household: {
                ...profile.household,
                householdSize: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
              },
            })
          }
          className="tabular-nums min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        />
      </div>
    </section>
  );
}
