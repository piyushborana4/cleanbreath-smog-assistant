import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { AppTab } from '../StitchShell';
import { AccountMenuDropdown } from './AccountMenuDropdown';

interface AccountMenuProps {
  user: User | null;
  t: Translations;
  iconBtnClass: string;
  onSelectTab: (tab: AppTab) => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

/**
 * Dropdown account menu in the top bar with Escape and click-outside dismissal.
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
        <AccountMenuDropdown
          user={user}
          t={t}
          onSelectTab={onSelectTab}
          onSignIn={onSignIn}
          onSignOut={onSignOut}
          onClose={() => { setAccountOpen(false); }}
        />
      )}
    </div>
  );
}
