import type { RecommendationDetailItem } from '../RecommendationDetailView';

interface DetailHeroCardProps {
  item: RecommendationDetailItem;
  isDone: boolean;
  onToggleDone: (id: string) => void;
}

/**
 * Top summary card for an action recommendation with category badge and completion button.
 */
export function DetailHeroCard({ item, isDone, onToggleDone }: DetailHeroCardProps) {
  return (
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
  );
}
