import { useOnboardingWizard } from '../hooks/useOnboardingWizard';
import type { Translations } from '../i18n/translations';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { OnboardingHouseholdStep } from './onboarding/OnboardingHouseholdStep';
import { OnboardingLifestyleStep } from './onboarding/OnboardingLifestyleStep';
import { OnboardingLocationStep } from './onboarding/OnboardingLocationStep';
import { OnboardingStepNav } from './onboarding/OnboardingStepNav';
import { OnboardingWizardFooter } from './onboarding/OnboardingWizardFooter';
import { OnboardingWizardHeader } from './onboarding/OnboardingWizardHeader';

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
 * 3-step editorial onboarding wizard for location, household, and lifestyle.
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
  const wizard = useOnboardingWizard(profile, onChange, onSubmit);
  const submitLabel =
    wizard.step === 1
      ? t.nextHousehold
      : wizard.step === 2
        ? t.nextLifestyle
        : loading
          ? 'Updating…'
          : t.seeTodayPlan;

  return (
    <form
      onSubmit={wizard.handleFormSubmit}
      className="min-h-screen flex flex-col max-w-[720px] mx-auto px-4 py-6 gap-6"
    >
      <OnboardingWizardHeader
        theme={theme}
        t={t}
        onSkip={onSkip}
        onToggleTheme={onToggleTheme}
      />

      <OnboardingStepNav step={wizard.step} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col gap-6 focus:outline-none"
      >
        {wizard.step === 1 && (
          <OnboardingLocationStep
            profile={profile}
            searchQuery={wizard.searchQuery}
            locating={wizard.locating}
            geoError={wizard.geoError}
            displayPresets={wizard.displayPresets}
            t={t}
            onChange={onChange}
            onSearchInput={wizard.handleSearchInput}
            onGeolocate={wizard.handleGeolocate}
            onSelectStation={wizard.handleSelectStation}
          />
        )}
        {wizard.step === 2 && <OnboardingHouseholdStep profile={profile} t={t} onChange={onChange} />}
        {wizard.step === 3 && <OnboardingLifestyleStep profile={profile} t={t} onChange={onChange} />}
      </main>

      <OnboardingWizardFooter
        step={wizard.step}
        loading={loading}
        submitLabel={submitLabel}
        t={t}
        onBack={() => { wizard.setStep((s) => (s - 1) as 1 | 2 | 3); }}
      />
    </form>
  );
}
