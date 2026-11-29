import type { IndoorHack } from '../../shared/schemas/plan.schema';

export type CostFilter = 'all' | IndoorHack['costTier'];

interface CostFilterBarProps {
  filter: CostFilter;
  totalCount: number;
  onSelectFilter: (filter: CostFilter) => void;
}

const segmentClass = (active: boolean) =>
  `min-h-[44px] px-3 py-2 text-[0.875rem] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
    active
      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
      : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
  }`;

/**
 * Segmented filter bar for Indoor Hacks cost tiers (All, Free, Low cost, Moderate).
 */
export function CostFilterBar({ filter, totalCount, onSelectFilter }: CostFilterBarProps) {
  const options = [
    ['all', `All (${String(totalCount)})`],
    ['free', 'Free'],
    ['low_cost', 'Low cost'],
    ['moderate', 'Moderate'],
  ] as const;

  return (
    <div
      className="inline-grid grid-cols-4 self-start w-full sm:w-auto rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
      role="group"
      aria-label="Filter by budget"
    >
      {options.map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={filter === value}
          onClick={() => { onSelectFilter(value); }}
          className={segmentClass(filter === value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
