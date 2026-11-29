import type { ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../i18n/translations';
import type { Language } from '../shared/schemas/profile.schema';
import { AccountMenu } from './shell/AccountMenu';
import { BottomNavBar } from './shell/BottomNavBar';

/**
 * Primary top-level tabs rendered inside StitchShell.
 */
export type AppTab = 'dashboard' | 'hacks' | 'chat' | 'community' | 'settings';

interface StitchShellProps {
  activeTab: AppTab;
  locationLabel: string;
  language: Language;
  theme: 'light' | 'dark';
  t: Translations;
  user?: User | null;
  onSelectTab: (tab: AppTab) => void;
  onOpenOnboarding: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
  onOpenDisclaimer?: () => void;
  children: ReactNode;
  hideBottomNav?: boolean;
}

const ICON_BTN_CLASS =
  'inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background shrink-0';

/**
 * Shared CleanBreath application shell: quiet editorial header with account menu,
 * 720px reading column, page footer with medical-notice link, and 56px 5-tab bottom bar.
 */
export function StitchShell({
  activeTab,
  locationLabel,
  language,
  theme,
  t,
  user = null,
  onSelectTab,
  onOpenOnboarding,
  onToggleTheme,
  onToggleLanguage,
  onSignIn,
  onSignOut,
  onOpenDisclaimer,
  children,
  hideBottomNav = false,
}: StitchShellProps) {
  return (
    <div className="min-h-screen flex flex-col max-w-[720px] mx-auto">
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

      <div className="flex-1 flex flex-col">{children}</div>

      <footer
        className={`border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-4 ${
          hideBottomNav ? 'pb-6' : 'pb-20'
        } flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant`}
      >
        <span>{t.disclaimerBar}</span>
        <button
          type="button"
          onClick={() => {
            if (onOpenDisclaimer) {
              onOpenDisclaimer();
            } else {
              onSelectTab('settings');
            }
          }}
          className="min-h-[44px] inline-flex items-center font-medium text-light-primary dark:text-dark-primary underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background rounded-[6px] whitespace-nowrap"
        >
          {t.notMedicalAdviceLink}
        </button>
      </footer>

      {!hideBottomNav && <BottomNavBar activeTab={activeTab} t={t} onSelectTab={onSelectTab} />}
    </div>
  );
}
