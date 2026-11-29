import type { Translations } from '../../i18n/translations';

interface FooterProps {
  step: 1 | 2 | 3;
  loading: boolean;
  submitLabel: string;
  t: Translations;
  onBack: () => void;
}

/**
 * Editorial footer for the onboarding wizard with Back and Next buttons.
 */
export function OnboardingWizardFooter({ step, loading, submitLabel, t, onBack }: FooterProps) {
  return (
    <footer className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="flex items-center justify-between gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={onBack}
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
          {submitLabel}
        </button>
      </div>
      <p className="font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {t.disclaimerBar}
      </p>
    </footer>
  );
}
