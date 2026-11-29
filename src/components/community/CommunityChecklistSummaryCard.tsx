import type { Translations } from '../../i18n/translations';
import type { CommunityChecklist as CommunityChecklistData } from '../../shared/schemas/community.schema';

interface SummaryCardProps {
  checklist: CommunityChecklistData;
  activeCount: number;
  totalCount: number;
  publishedId: string | null;
  t: Translations;
  onPublish: () => void;
  onCopy: () => void;
}

/**
 * Summary badge and action toolbar (save to cloud / share) for active community checklist.
 */
export function CommunityChecklistSummaryCard({
  checklist,
  activeCount,
  totalCount,
  publishedId,
  t,
  onPublish,
  onCopy,
}: SummaryCardProps) {
  return (
    <section className="p-4 sm:p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="font-title font-semibold text-[1.0625rem] text-light-on-surface dark:text-dark-on-surface tabular-nums">
          {activeCount} of {totalCount} actions active
        </p>
        <p className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {checklist.locality} · AQI {checklist.aqi}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPublish}
          className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium shrink-0 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
        >
          {publishedId ? t.savedSuccess : t.savePlanCloud}
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
        >
          {t.shareBtn}
        </button>
      </div>
    </section>
  );
}
