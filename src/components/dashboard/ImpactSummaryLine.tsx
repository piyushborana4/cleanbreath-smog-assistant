import { formatConfidenceLabel } from '../../shared/utils/formatters';

interface ImpactSummaryLineProps {
  effect: string;
  confidence: 'low' | 'medium' | 'high';
}

/**
 * Concise impact effect summary with confidence pill.
 */
export function ImpactSummaryLine({ effect, confidence }: ImpactSummaryLineProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-1 text-[0.8125rem]">
      <span className="font-medium text-light-primary dark:text-dark-primary tabular-nums">
        {effect}
      </span>
      <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-medium text-light-on-surface dark:text-dark-on-surface">
        {formatConfidenceLabel(confidence)}
      </span>
    </div>
  );
}
