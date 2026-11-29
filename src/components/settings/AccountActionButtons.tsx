import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';

interface ActionButtonsProps {
  user: User | null;
  t: Translations;
  onSignIn: () => void;
  onSignInGuest: () => void;
  onSignOut: () => void;
}

/**
 * Guest sign-in, Google sign-in, and sign-out action buttons for settings.
 */
export function AccountActionButtons({
  user,
  t,
  onSignIn,
  onSignInGuest,
  onSignOut,
}: ActionButtonsProps) {
  if (user) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {user.isAnonymous && (
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            {t.switchGoogle}
          </button>
        )}
        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          {t.signOut}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onSignInGuest}
        className="min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
      >
        {t.signInGuest}
      </button>
      <button
        type="button"
        onClick={onSignIn}
        className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
      >
        {t.signInGoogle}
      </button>
    </div>
  );
}
