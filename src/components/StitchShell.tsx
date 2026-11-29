import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../i18n/translations';
import type { Language } from '../shared/schemas/profile.schema';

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
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [accountOpen]);

  const navItems: Array<{ id: AppTab; label: string; icon: string }> = [
    { id: 'dashboard', label: t.tabToday, icon: 'home' },
    { id: 'hacks', label: t.tabHacks, icon: 'home_repair_service' },
    { id: 'chat', label: t.tabAsk, icon: 'chat_bubble_outline' },
    { id: 'community', label: t.tabCommunity, icon: 'groups' },
    { id: 'settings', label: t.tabSettings, icon: 'tune' },
  ];

  const accountInitial =
    user && !user.isAnonymous
      ? (user.displayName?.[0] || user.email?.[0] || 'U').toUpperCase()
      : null;

  const iconBtnClass =
    'inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2.5 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background shrink-0';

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
            className={`${iconBtnClass} font-label text-[0.8125rem] font-medium whitespace-nowrap`}
          >
            {language === 'en' ? 'हिन्दी' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className={iconBtnClass}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              aria-label="Account menu"
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              className={`${iconBtnClass} font-label text-[0.8125rem] font-semibold`}
            >
              {accountInitial ? (
                <span>{accountInitial}</span>
              ) : (
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  person
                </span>
              )}
            </button>

            {accountOpen && (
              <div
                role="menu"
                aria-label="Account options"
                className="absolute right-0 mt-2 w-60 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-2 z-40"
              >
                <div className="px-3 py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="font-label text-[0.8125rem] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {user
                      ? user.isAnonymous
                        ? t.guestSessionLabel
                        : user.displayName || user.email || 'Signed in'
                      : 'Device-only mode'}
                  </p>
                </div>

                {(!user || user.isAnonymous) && onSignIn && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignIn();
                    }}
                    className="w-full min-h-[44px] px-3 text-left font-label text-[0.875rem] font-medium text-light-primary dark:text-dark-primary rounded-[8px] hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                  >
                    {t.signInGoogle}
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    onSelectTab('settings');
                  }}
                  className="w-full min-h-[44px] px-3 text-left font-label text-[0.875rem] font-medium text-light-on-surface dark:text-dark-on-surface rounded-[8px] hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  {t.tabSettings}
                </button>

                {user && onSignOut && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                    className="w-full min-h-[44px] px-3 text-left font-label text-[0.875rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant rounded-[8px] hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                  >
                    {t.signOut}
                  </button>
                )}
              </div>
            )}
          </div>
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

      {!hideBottomNav && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="max-w-[720px] mx-auto">
            <nav aria-label="Primary navigation" className="grid grid-cols-5">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative h-14 px-1 flex flex-col items-center justify-center gap-0.5 font-label text-[0.75rem] leading-tight whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                      isActive
                        ? 'text-light-primary dark:text-dark-primary font-semibold'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-3 h-0.5 bg-light-primary dark:bg-dark-primary"
                      />
                    )}
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="truncate max-w-full">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
