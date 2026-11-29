import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { SavedPlanRecord } from '../../services/firebase';
import { AccountActionButtons } from './AccountActionButtons';
import { SavedPlansList } from './SavedPlansList';

interface AccountSettingsSectionProps {
  user: User | null;
  savedPlans: SavedPlanRecord[];
  cloudStatus: string | null;
  t: Translations;
  onSignIn: () => void;
  onSignInGuest: () => void;
  onSignOut: () => void;
  onDeletePlan: (planId: string) => void;
}

/**
 * Firebase account sign-in/out controls and user-owned saved plans list.
 */
export function AccountSettingsSection({
  user,
  savedPlans,
  cloudStatus,
  t,
  onSignIn,
  onSignInGuest,
  onSignOut,
  onDeletePlan,
}: AccountSettingsSectionProps) {
  const statusCopy = user
    ? user.isAnonymous
      ? `${t.guestSessionLabel} — plans synced to Firestore.`
      : `Signed in as ${[user.displayName, user.email].find(Boolean) ?? 'CleanBreath Member'}`
    : 'Continue as a guest or sign in with Google to save daily plans and checklists.';

  return (
    <section
      aria-labelledby="account-heading"
      className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex-1 min-w-[200px]">
          <h2 id="account-heading" className="font-title font-semibold text-[1.0625rem]">
            Account &amp; Saved Plans
          </h2>
          <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {statusCopy}
          </p>
        </div>
        <AccountActionButtons
          user={user}
          t={t}
          onSignIn={onSignIn}
          onSignInGuest={onSignInGuest}
          onSignOut={onSignOut}
        />
      </div>

      {cloudStatus && cloudStatus !== 'saved' && (
        <p
          role="status"
          aria-live="polite"
          className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {cloudStatus}
        </p>
      )}

      {user && <SavedPlansList savedPlans={savedPlans} onDeletePlan={onDeletePlan} />}
    </section>
  );
}
