import { useState } from 'react';
import type { Translations } from '../i18n/translations';
import type { IndoorHack } from '../shared/schemas/plan.schema';
import { CostFilterBar, type CostFilter } from './hacks/CostFilterBar';
import { HackListRow } from './hacks/HackListRow';
import type { RecommendationDetailItem } from './RecommendationDetailView';

interface IndoorHacksPanelProps {
  hacks: IndoorHack[];
  loading: boolean;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
}

/**
 * Editorial Indoor Air Hacks screen with segmented budget filter and list rows.
 */
export function IndoorHacksPanel({ hacks, loading, t, onSelectDetail }: IndoorHacksPanelProps) {
  const [filter, setFilter] = useState<CostFilter>('all');
  const sorted = hacks.toSorted((a, b) => a.rank - b.rank);
  const filtered = filter === 'all' ? sorted : sorted.filter((h) => h.costTier === filter);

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

      <CostFilterBar filter={filter} totalCount={sorted.length} onSelectFilter={setFilter} />

      {loading && hacks.length === 0 ? (
        <div
          aria-busy="true"
          aria-live="polite"
          className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
        >
          <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Ranking indoor air quality hacks for your budget…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <section className="flex flex-col items-start gap-3 p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title font-semibold text-[1.0625rem]">No hacks match this filter</h2>
          <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Try viewing all budget levels to see free and low-cost ways to protect your home.
          </p>
          <button
            type="button"
            onClick={() => { setFilter('all'); }}
            className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium"
          >
            Show all hacks
          </button>
        </section>
      ) : (
        <section
          aria-label="Indoor air hacks list"
          className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden"
        >
          {filtered.map((hack) => (
            <HackListRow key={hack.rank} hack={hack} onSelectDetail={onSelectDetail} />
          ))}
        </section>
      )}
    </main>
  );
}
