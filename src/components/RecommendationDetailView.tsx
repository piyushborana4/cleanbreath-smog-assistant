import type { Translations } from '../i18n/translations';
import type { ImpactExplainer } from '../shared/schemas/plan.schema';

export interface RecommendationDetailItem {
  id: string;
  badgeText: string;
  badgeIcon: string;
  title: string;
  description: string;
  extraNote?: string;
  costLabel?: string;
  timingOrDifficulty?: string;
  impact: ImpactExplainer;
  returnTab: 'dashboard' | 'hacks';
}

interface RecommendationDetailViewProps {
  item: RecommendationDetailItem;
  isDone: boolean;
  theme: 'light' | 'dark';
  t: Translations;
  onToggleDone: (id: string) => void;
  onBack: () => void;
  onToggleTheme: () => void;
  onOpenDisclaimer?: () => void;
}

function parsePercentEstimate(effect: string): number {
  const match = effect.match(/(\d{1,3})\s*%/);
  if (!match) return 30;
  return Math.max(10, Math.min(95, Number(match[1])));
}

/**
 * Editorial Recommendation Detail view displaying one consistent Impact Explainer
 * block, action completion toggle, metadata, escalation notice, and footer link.
 */
export function RecommendationDetailView({
  item,
  isDone,
  theme,
  t,
  onToggleDone,
  onBack,
  onToggleTheme,
  onOpenDisclaimer,
}: RecommendationDetailViewProps) {
  const confidenceText =
    item.impact.confidence === 'high'
      ? 'High'
      : item.impact.confidence === 'medium'
        ? 'Medium'
        : 'Low';

  const progressPct = parsePercentEstimate(item.impact.estimatedEffect);

  return (
    <div className="min-h-screen flex flex-col max-w-[720px] mx-auto">
      <header className="sticky top-0 z-20 bg-light-background/95 dark:bg-dark-background/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <p className="font-headline font-semibold text-[1.0625rem] text-light-on-surface dark:text-dark-on-surface">
            Recommendation detail
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 px-4 py-6 flex flex-col gap-6 focus:outline-none"
      >
        {/* Action Summary */}
        <section className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-[0.8125rem] font-medium">
              {item.badgeText}
            </span>
          </div>

          <h1
            tabIndex={-1}
            className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface focus:outline-none"
          >
            {item.title}
          </h1>
          <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {item.description}
          </p>

          {item.extraNote && (
            <p className="font-body text-[0.875rem] text-light-on-surface dark:text-dark-on-surface bg-light-surface-container-low dark:bg-dark-surface-container p-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant">
              {item.extraNote}
            </p>
          )}

          <button
            type="button"
            aria-pressed={isDone}
            onClick={() => onToggleDone(item.id)}
            className={`inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] font-label text-[0.875rem] font-medium self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface ${
              isDone
                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-primary dark:border-dark-primary'
                : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
            }`}
          >
            {isDone ? 'Done for today' : 'Mark as done today'}
          </button>
        </section>

        {/* Consistent Impact Explainer */}
        <section
          aria-labelledby="impact-heading"
          className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="impact-heading"
              className="font-headline font-semibold text-[1.25rem] text-light-on-surface dark:text-dark-on-surface"
            >
              {t.effectLabel}
            </h2>
            <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-label text-[0.8125rem] font-medium text-light-on-surface dark:text-dark-on-surface">
              {t.confidenceLabel}: {confidenceText}
            </span>
          </div>

          <p className="font-title font-semibold text-[1.0625rem] text-light-primary dark:text-dark-primary tabular-nums">
            {item.impact.estimatedEffect}
          </p>

          <div
            className="w-full h-2.5 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Estimated impact magnitude: ${item.impact.estimatedEffect}`}
          >
            <div
              className="h-full bg-light-primary dark:bg-dark-primary"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
            <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.whyLabel}
            </p>
            <p className="font-body text-[0.875rem] text-light-on-surface dark:text-dark-on-surface">
              {item.impact.why}
            </p>
            <p className="font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {item.impact.isEstimateDisclaimer}
            </p>
          </div>
        </section>

        {/* Context Metadata */}
        <section
          aria-label="Action details"
          className="grid grid-cols-1 sm:grid-cols-2 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
        >
          <div className="p-4">
            <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cost / Type
            </p>
            <p className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
              {item.costLabel || 'Daily habit'}
            </p>
          </div>
          <div className="p-4">
            <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Timing
            </p>
            <p className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
              {item.timingOrDifficulty || 'Today'}
            </p>
          </div>
        </section>

        {/* Medical Escalation Notice */}
        <section
          aria-labelledby="detail-escalation-heading"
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
              id="detail-escalation-heading"
              className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface"
            >
              {t.escalationTitle}
            </h2>
            <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.escalationBody}
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-4 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span>{t.disclaimerBar}</span>
        {onOpenDisclaimer && (
          <button
            type="button"
            onClick={onOpenDisclaimer}
            className="min-h-[44px] inline-flex items-center font-medium text-light-primary dark:text-dark-primary underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-[6px]"
          >
            {t.notMedicalAdviceLink}
          </button>
        )}
      </footer>
    </div>
  );
}
