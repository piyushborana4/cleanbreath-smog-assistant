import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { AppTab } from '../StitchShell';

interface AccountMenuDropdownProps {
  user: User | null;
  t: Translations;
  onSelectTab: (tab: AppTab) => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
  onClose: () => void;
}

/**
 * Dropdown list of actions: Google sign-in, Settings navigation, and Sign-out.
 */
export function AccountMenuDropdown({
  user,
  t,
  onSelectTab,
  onSignIn,
  onSignOut,
  onClose,
}: AccountMenuDropdownProps) {
  const userLabel = user
    ? user.isAnonymous
      ? t.guestSessionLabel
      : [user.displayName, user.email].find(Boolean) ?? 'Signed in'
    : 'Device-only mode';

  return (
    <div
      role="menu"
      aria-label="Account options"
      className="absolute right-0 mt-2 w-60 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-2 z-40"
    >
      <div className="px-3 py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <p className="font-label text-[0.8125rem] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
          {userLabel}
        </p>
      </div>

      {(!user || user.isAnonymous) && onSignIn && (
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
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
          onClose();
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
            onClose();
            onSignOut();
          }}
          className="w-full min-h-[44px] px-3 text-left font-label text-[0.875rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant rounded-[8px] hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          {t.signOut}
        </button>
      )}
    </div>
  );
}
