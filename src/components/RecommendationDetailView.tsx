import type { Translations } from '../i18n/translations';
import type { ImpactExplainer } from '../shared/schemas/plan.schema';
import { DetailHeader } from './detail/DetailHeader';
import { ImpactProgressSection } from './detail/ImpactProgressSection';

/**
 * Unified detail item payload navigated to from Today routines or Indoor Air Hacks.
 */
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
  return (
    <div className="min-h-screen flex flex-col max-w-[720px] mx-auto">
      <DetailHeader theme={theme} onBack={onBack} onToggleTheme={onToggleTheme} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 px-4 py-6 flex flex-col gap-6 focus:outline-none"
      >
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
            onClick={() => { onToggleDone(item.id); }}
            className={`inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] font-label text-[0.875rem] font-medium self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface ${
              isDone
                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-primary dark:border-dark-primary'
                : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
            }`}
          >
            {isDone ? 'Done for today' : 'Mark as done today'}
          </button>
        </section>

        <ImpactProgressSection impact={item.impact} t={t} />

        <section
          aria-label="Action details"
          className="grid grid-cols-1 sm:grid-cols-2 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
        >
          <div className="p-4">
            <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cost / Type
            </p>
            <p className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
              {item.costLabel ?? 'Daily habit'}
            </p>
          </div>
          <div className="p-4">
            <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Timing
            </p>
            <p className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
              {item.timingOrDifficulty ?? 'Today'}
            </p>
          </div>
        </section>

        <section
          aria-labelledby="detail-escalation-heading"
          className="p-4 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3"
        >
          <span className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error shrink-0 mt-0.5" aria-hidden="true">
            warning
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="detail-escalation-heading" className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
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
