import type { Translations } from '../../i18n/translations';

interface DashboardLoadingStateProps {
  locality: string;
  city: string;
}

/**
 * Quiet skeleton loading state respecting prefers-reduced-motion.
 */
export function DashboardLoadingState({ locality, city }: DashboardLoadingStateProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading air quality data"
      className="flex-1 px-4 py-6 flex flex-col gap-6 focus:outline-none"
    >
      <h1 className="sr-only">Loading Today’s Air Quality</h1>
      <div className="p-6 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 motion-safe:animate-pulse">
        <div className="h-4 w-48 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container" />
        <div className="h-12 w-28 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container" />
        <div className="h-4 w-full rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container" />
      </div>
      <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Fetching latest readings for {locality}, {city}…
      </p>
    </main>
  );
}

interface DashboardErrorStateProps {
  error: string;
  onRetry: () => void;
  onOpenHacks: () => void;
}

/**
 * Quiet error fallback matching the flat 1px editorial surface style.
 */
export function DashboardErrorState({ error, onRetry, onOpenHacks }: DashboardErrorStateProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 flex flex-col gap-6 focus:outline-none"
    >
      <div
        role="alert"
        className="flex flex-col gap-4 p-6 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="flex items-center gap-2 text-light-error dark:text-dark-error">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            error
          </span>
          <h1 className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface">
            Could not load AQI readings
          </h1>
        </div>
        <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {error}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onOpenHacks}
            className="min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
          >
            View indoor hacks
          </button>
        </div>
      </div>
    </main>
  );
}

interface SafetyEscalationBannerProps {
  t: Translations;
  customEscalationText?: string;
}

/**
 * Quiet medical escalation notice rendered in the lower sources/safety section.
 */
export function SafetyEscalationBanner({ t, customEscalationText }: SafetyEscalationBannerProps) {
  return (
    <section
      aria-labelledby="escalation-heading"
      className="p-4 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3"
    >
      <span
        className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error shrink-0 mt-0.5"
        aria-hidden="true"
      >
        warning
      </span>
      <div className="flex flex-col gap-1">
        <h2
          id="escalation-heading"
          className="font-headline font-semibold text-[1.0625rem] leading-[1.4] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.escalationTitle}
        </h2>
        <p className="font-body text-[0.875rem] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {customEscalationText ?? t.escalationBody}
        </p>
      </div>
    </section>
  );
}
