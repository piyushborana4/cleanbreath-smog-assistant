export interface PollutantItem {
  name: string;
  value: number;
  unit: string;
  context: string;
}

interface PollutantCellProps {
  item: PollutantItem;
  idx: number;
}

/**
 * Single grid cell displaying pollutant name, context, numeric readout, and unit.
 */
export function PollutantCell({ item, idx }: PollutantCellProps) {
  return (
    <li
      className={`px-4 py-3 flex items-baseline justify-between gap-4 border-light-outline-variant dark:border-dark-outline-variant ${
        idx < 2 ? 'sm:border-b' : ''
      } ${idx % 2 === 0 ? 'sm:border-r' : ''}`}
    >
      <div className="flex flex-col">
        <span className="font-label text-[0.875rem] font-medium text-light-on-surface dark:text-dark-on-surface">
          {item.name}
        </span>
        <span className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {item.context}
        </span>
      </div>
      <span className="font-headline font-semibold text-[1.0625rem] tabular-nums text-light-on-surface dark:text-dark-on-surface">
        {item.value}{' '}
        <span className="font-body font-normal text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {item.unit}
        </span>
      </span>
    </li>
  );
}
