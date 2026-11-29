import type { Translations } from '../../i18n/translations';
import type { RecommendationDetailItem } from '../RecommendationDetailView';

interface DetailMetadataProps {
  item: RecommendationDetailItem;
  t: Translations;
}

/**
 * Action cost, timing, and medical escalation disclaimer blocks.
 */
export function DetailMetadataSection({ item, t }: DetailMetadataProps) {
  return (
    <>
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
    </>
  );
}
