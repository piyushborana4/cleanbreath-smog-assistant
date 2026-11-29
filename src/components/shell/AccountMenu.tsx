import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { AppTab } from '../StitchShell';

interface AccountMenuProps {
  user: User | null;
  t: Translations;
  iconBtnClass: string;
  onSelectTab: (tab: AppTab) => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

/**
 * Dropdown account menu in the top editorial bar supporting Google Sign-In,
 * Settings navigation, and Sign Out with Escape and outside-click dismissal.
 */
export function AccountMenu({
  user,
  t,
  iconBtnClass,
  onSelectTab,
  onSignIn,
  onSignOut,
}: AccountMenuProps) {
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

  const accountInitial =
    user && !user.isAnonymous
      ? ([user.displayName?.[0], user.email?.[0]].find(Boolean) ?? 'U').toUpperCase()
      : null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => { setAccountOpen((open) => !open); }}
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
                  : [user.displayName, user.email].find(Boolean) ?? 'Signed in'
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
  );
}
