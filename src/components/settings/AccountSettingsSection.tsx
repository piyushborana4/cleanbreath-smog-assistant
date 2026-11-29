import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { SavedPlanRecord } from '../../services/firebase';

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
        {user ? (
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
        ) : (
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
        )}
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

      {user && savedPlans.length > 0 && (
        <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
          {savedPlans.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-title font-semibold text-[1rem] tabular-nums">
                  {item.locationLabel} · AQI {item.aqi}
                </p>
                <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.personalizationSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { onDeletePlan(item.id); }}
                aria-label={`Remove saved plan for ${item.locationLabel}`}
                className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
