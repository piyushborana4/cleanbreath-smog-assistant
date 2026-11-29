import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { Language } from '../../shared/schemas/profile.schema';
import type { AppTab } from '../StitchShell';
import { AccountMenu } from './AccountMenu';

export const ICON_BTN_CLASS =
  'inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background shrink-0';

interface StitchHeaderProps {
  locationLabel: string;
  language: Language;
  theme: 'light' | 'dark';
  t: Translations;
  user: User | null;
  onSelectTab: (tab: AppTab) => void;
  onOpenOnboarding: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

/**
 * Editorial top navigation bar with brand, location selector, theme, language, and account.
 */
export function StitchHeader({
  locationLabel,
  language,
  theme,
  t,
  user,
  onSelectTab,
  onOpenOnboarding,
  onToggleTheme,
  onToggleLanguage,
  onSignIn,
  onSignOut,
}: StitchHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-light-background/95 dark:bg-dark-background/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 flex items-center justify-between gap-2">
      <div className="flex flex-col min-w-0">
        <p className="font-headline font-semibold text-[1.0625rem] leading-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
          {t.brandName}
        </p>
        <button
          type="button"
          onClick={onOpenOnboarding}
          aria-label={`Change neighbourhood, currently ${locationLabel}`}
          className="inline-flex items-center gap-1 min-h-[44px] -my-2 font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background rounded-[6px] max-w-full truncate text-left"
        >
          <span className="truncate">{locationLabel}</span>
        </button>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={
            language === 'en' ? 'Switch language to Hindi' : 'Switch language to English'
          }
          className={`${ICON_BTN_CLASS} font-label text-[0.8125rem] font-medium whitespace-nowrap`}
        >
          {language === 'en' ? 'हिन्दी' : 'EN'}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className={ICON_BTN_CLASS}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        <AccountMenu
          user={user}
          t={t}
          iconBtnClass={ICON_BTN_CLASS}
          onSelectTab={onSelectTab}
          {...(onSignIn ? { onSignIn } : {})}
          {...(onSignOut ? { onSignOut } : {})}
        />
      </div>
    </header>
  );
}
