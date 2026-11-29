import type { ReactNode } from 'react';

interface PlanListRowProps {
  label: string;
  isDone?: boolean;
  title: string;
  body: string;
  footer: ReactNode;
  highlightLabel?: boolean;
  onClick: () => void;
}

/**
 * Reusable interactive row inside the DailyPlanSection hairline list.
 */
export function PlanListRow({
  label,
  isDone = false,
  title,
  body,
  footer,
  highlightLabel = false,
  onClick,
}: PlanListRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 py-4 flex items-start justify-between gap-4 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
    >
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`font-label text-[0.8125rem] font-medium ${
              highlightLabel
                ? 'text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {label}
          </span>
          {isDone && (
            <span className="px-2 py-0.5 rounded-[6px] bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-[0.75rem] font-medium">
              Done
            </span>
          )}
        </div>
        <h3 className="font-headline font-semibold text-[1.0625rem] leading-[1.4] text-light-on-surface dark:text-dark-on-surface">
          {title}
        </h3>
        <p className="font-body text-[0.875rem] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {body}
        </p>
        {footer}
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
