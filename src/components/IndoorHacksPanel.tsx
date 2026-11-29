import { useState } from 'react';
import type { Translations } from '../i18n/translations';
import type { IndoorHack } from '../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from './RecommendationDetailView';

interface IndoorHacksPanelProps {
  hacks: IndoorHack[];
  loading: boolean;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
}

type CostFilter = 'all' | IndoorHack['costTier'];

const COST_LABELS: Record<IndoorHack['costTier'], string> = {
  free: 'Free',
  low_cost: 'Low cost',
  moderate: 'Moderate',
};

/**
 * Editorial Indoor Air Hacks screen with segmented budget filter,
 * hairline-divided list rows, cost tags, and detail navigation.
 */
export function IndoorHacksPanel({ hacks, loading, t, onSelectDetail }: IndoorHacksPanelProps) {
  const [filter, setFilter] = useState<CostFilter>('all');

  const sorted = [...hacks].sort((a, b) => a.rank - b.rank);
  const filtered = filter === 'all' ? sorted : sorted.filter((h) => h.costTier === filter);

  const segmentClass = (active: boolean) =>
    `min-h-[44px] px-3 py-2 text-[0.875rem] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
      active
        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
        : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
    }`;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 pb-28 flex flex-col gap-6 focus:outline-none"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface">
          {t.indoorHacksTitle}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.indoorHacksSub}
        </p>
      </div>

      {/* Budget Segmented Control */}
      <div
        className="inline-grid grid-cols-4 self-start w-full sm:w-auto rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
        role="group"
        aria-label="Filter by budget"
      >
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
          className={segmentClass(filter === 'all')}
        >
          All ({sorted.length})
        </button>
        <button
          type="button"
          aria-pressed={filter === 'free'}
          onClick={() => setFilter('free')}
          className={segmentClass(filter === 'free')}
        >
          Free
        </button>
        <button
          type="button"
          aria-pressed={filter === 'low_cost'}
          onClick={() => setFilter('low_cost')}
          className={segmentClass(filter === 'low_cost')}
        >
          Low cost
        </button>
        <button
          type="button"
          aria-pressed={filter === 'moderate'}
          onClick={() => setFilter('moderate')}
          className={segmentClass(filter === 'moderate')}
        >
          Moderate
        </button>
      </div>

      {loading && hacks.length === 0 ? (
        <div
          aria-busy="true"
          aria-live="polite"
          className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
        >
          <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Ranking indoor air quality hacks for your budget…
          </p>
          <div className="space-y-3" aria-hidden="true">
            <div className="h-4 w-3/4 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container" />
            <div className="h-4 w-1/2 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container" />
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <section className="flex flex-col items-start gap-3 p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title font-semibold text-[1.0625rem]">No hacks match this filter</h2>
          <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Try viewing all budget levels to see free and low-cost ways to protect your home.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
          >
            Show all hacks
          </button>
        </section>
      ) : (
        <section
          aria-label="Indoor air hacks list"
          className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden"
        >
          {filtered.map((hack) => {
            const costLabel = COST_LABELS[hack.costTier];
            return (
              <button
                key={hack.rank}
                type="button"
                onClick={() =>
                  onSelectDetail({
                    id: `hack-${hack.rank}`,
                    badgeText: `#${hack.rank} · ${costLabel}`,
                    badgeIcon: 'tune',
                    title: hack.title,
                    description: hack.steps,
                    extraNote: `Honest evidence note: ${hack.honestyNote}`,
                    costLabel,
                    timingOrDifficulty: `Rank #${hack.rank}`,
                    impact: hack.impact,
                    returnTab: 'hacks',
                  })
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
          })}
        </section>
      )}
    </main>
  );
}
