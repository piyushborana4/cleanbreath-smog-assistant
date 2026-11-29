import type { IndoorHack } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';

const COST_LABELS: Record<IndoorHack['costTier'], string> = {
  free: 'Free',
  low_cost: 'Low cost',
  moderate: 'Moderate',
};

interface HackListRowProps {
  hack: IndoorHack;
  onSelectDetail: (item: RecommendationDetailItem) => void;
}

/**
 * Single editorial row displaying a ranked indoor air quality hack and drill-down button.
 */
export function HackListRow({ hack, onSelectDetail }: HackListRowProps) {
  const costLabel = COST_LABELS[hack.costTier];

  return (
    <button
      type="button"
      onClick={() => { onSelectDetail({
          id: `hack-${String(hack.rank)}`,
          badgeText: `#${String(hack.rank)} · ${costLabel}`,
          badgeIcon: 'tune',
          title: hack.title,
          description: hack.steps,
          extraNote: `Honest evidence note: ${hack.honestyNote}`,
          costLabel,
          timingOrDifficulty: `Rank #${String(hack.rank)}`,
          impact: hack.impact,
          returnTab: 'hacks',
        }); }
      }
      className="w-full p-4 sm:p-5 flex items-start justify-between gap-4 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
    >
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              #{hack.rank}
            </span>
            <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-[0.8125rem] font-medium">
              {costLabel}
            </span>
          </div>
          <span className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary tabular-nums">
            {hack.impact.estimatedEffect}
          </span>
        </div>
        <h2 className="font-title font-semibold text-[1.0625rem] text-light-on-surface dark:text-dark-on-surface">
          {hack.title}
        </h2>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {hack.steps}
        </p>
        <p className="font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Note: {hack.honestyNote}
        </p>
      </div>
      <span
        className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 mt-1"
        aria-hidden="true"
      >
        chevron_right
      </span>
    </button>
  );
}
