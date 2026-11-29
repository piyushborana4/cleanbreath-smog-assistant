import { STEP_LABELS, useOnboardingWizard } from '../hooks/useOnboardingWizard';
import type { Translations } from '../i18n/translations';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { OnboardingHouseholdStep } from './onboarding/OnboardingHouseholdStep';
import { OnboardingLifestyleStep } from './onboarding/OnboardingLifestyleStep';
import { OnboardingLocationStep } from './onboarding/OnboardingLocationStep';

export interface OnboardingWizardProps {
  profile: HouseholdProfile;
  theme: 'light' | 'dark';
  loading: boolean;
  t: Translations;
  onChange: (next: HouseholdProfile) => void;
  onSubmit: (profile: HouseholdProfile) => void;
  onSkip: () => void;
  onToggleTheme: () => void;
}

/**
 * 3-step editorial onboarding wizard with Step X of 3 progress bar,
 * plain radio/checkbox rows, and full keyboard/screen-reader support.
 */
export function OnboardingWizard({
  profile,
  theme,
  loading,
  t,
  onChange,
  onSubmit,
  onSkip,
  onToggleTheme,
}: OnboardingWizardProps) {
  const {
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
  } = useOnboardingWizard(profile, onChange, onSubmit);

  return (
    <form
      onSubmit={handleFormSubmit}
      className="min-h-screen flex flex-col max-w-[720px] mx-auto px-4 py-6 gap-6"
    >
      <header className="flex items-center justify-between gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
        <span className="font-headline font-semibold text-[1.0625rem] text-light-on-surface dark:text-dark-on-surface">
          {t.brandName}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[8px] font-label text-[0.875rem] font-medium text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            {t.onboardingSkip}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </header>

      <nav aria-label="Onboarding steps" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span
            aria-live="polite"
            className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary tabular-nums"
          >
            {STEP_LABELS[step]}
          </span>
        </div>
        <ol className="grid grid-cols-3 gap-2 list-none p-0 m-0">
          {(
            [
              [1, 'Step 1: Neighbourhood'],
              [2, 'Step 2: Household'],
              [3, 'Step 3: Lifestyle'],
            ] as const
          ).map(([n, label]) => (
            <li
              key={n}
              aria-current={step === n ? 'step' : undefined}
              className={`h-1.5 rounded-[6px] ${
                step >= n
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest'
              }`}
            >
              <span className="sr-only">{label}</span>
            </li>
          ))}
        </ol>
      </nav>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col gap-6 focus:outline-none"
      >
        {step === 1 && (
          <OnboardingLocationStep
            profile={profile}
            searchQuery={searchQuery}
            locating={locating}
            geoError={geoError}
            displayPresets={displayPresets}
            t={t}
            onChange={onChange}
            onSearchInput={handleSearchInput}
            onGeolocate={handleGeolocate}
            onSelectStation={handleSelectStation}
          />
        )}
        {step === 2 && <OnboardingHouseholdStep profile={profile} t={t} onChange={onChange} />}
        {step === 3 && <OnboardingLifestyleStep profile={profile} t={t} onChange={onChange} />}
      </main>

      <footer className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center justify-between gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              {t.back}
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="ml-auto inline-flex items-center justify-center min-h-[44px] px-5 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background disabled:opacity-60"
          >
            {step === 1
              ? t.nextHousehold
              : step === 2
                ? t.nextLifestyle
                : loading
                  ? 'Updating…'
                  : t.seeTodayPlan}
          </button>
        </div>
        <p className="font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.disclaimerBar}
        </p>
      </footer>
    </form>
  );
}
