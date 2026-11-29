import type { Translations } from '../../i18n/translations';
import type { ImpactExplainer } from '../../shared/schemas/plan.schema';
import { formatConfidenceLabel, parsePercentEstimate } from '../../shared/utils/formatters';

interface ImpactProgressSectionProps {
  impact: ImpactExplainer;
  t: Translations;
}

/**
 * Displays the expected exposure-reduction magnitude bar, confidence badge,
 * rationale, and estimate disclaimer for a recommendation.
 */
export function ImpactProgressSection({ impact, t }: ImpactProgressSectionProps) {
  const confidenceText = formatConfidenceLabel(impact.confidence);
  const progressPct = parsePercentEstimate(impact.estimatedEffect);

  return (
    <section
      aria-labelledby="impact-heading"
      className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="impact-heading"
          className="font-headline font-semibold text-[1.25rem] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.effectLabel}
        </h2>
        <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-label text-[0.8125rem] font-medium text-light-on-surface dark:text-dark-on-surface">
          {t.confidenceLabel}: {confidenceText}
        </span>
      </div>

      <p className="font-title font-semibold text-[1.0625rem] text-light-primary dark:text-dark-primary tabular-nums">
        {impact.estimatedEffect}
      </p>

      <div
        className="w-full h-2.5 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container overflow-hidden"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Estimated impact magnitude: ${impact.estimatedEffect}`}
      >
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
          <rect
            x={0}
            y={0}
            width={progressPct}
            height={10}
            className="fill-light-primary dark:fill-dark-primary"
          />
        </svg>
      </div>

      <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
        <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.whyLabel}
        </p>
        <p className="font-body text-[0.875rem] text-light-on-surface dark:text-dark-on-surface">
          {impact.why}
        </p>
        <p className="font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          {impact.isEstimateDisclaimer}
        </p>
      </div>
    </section>
  );
}
