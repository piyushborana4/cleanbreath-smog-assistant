import type { Translations } from '../../i18n/translations';

interface HeaderProps {
  theme: 'light' | 'dark';
  t: Translations;
  onSkip: () => void;
  onToggleTheme: () => void;
}

/**
 * Editorial header for the onboarding wizard with skip and theme controls.
 */
export function OnboardingWizardHeader({ theme, t, onSkip, onToggleTheme }: HeaderProps) {
  return (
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
  );
}
