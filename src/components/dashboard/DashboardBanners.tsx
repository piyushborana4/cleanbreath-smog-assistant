import type { Translations } from '../../i18n/translations';

interface DashboardBannersProps {
  isFallback: boolean;
  error: string | null;
  loadingPlan: boolean;
  t: Translations;
  onRetry: () => void;
}

/**
 * Non-fatal dashboard status banners: degraded offline/fallback notice, recoverable retry alert,
 * and progressive daily plan generation status.
 */
export function DashboardBanners({
  isFallback,
  error,
  loadingPlan,
  t,
  onRetry,
}: DashboardBannersProps) {
  return (
    <>
      {isFallback && (
        <div
          role="status"
          className="p-3 rounded-[12px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem]"
        >
          {t.offlineBanner}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 p-3 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-[0.875rem]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {loadingPlan && (
        <section
          aria-busy="true"
          aria-live="polite"
          className="p-4 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Generating daily plan…
          </p>
        </section>
      )}
    </>
  );
}
