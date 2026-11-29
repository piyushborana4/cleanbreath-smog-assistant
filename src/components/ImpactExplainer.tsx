import type { Translations } from '../i18n/translations';
import type { ImpactExplainer as ImpactExplainerData } from '../shared/schemas/plan.schema';
import { formatConfidenceLabel } from '../shared/utils/formatters';

interface ImpactExplainerProps {
  impact: ImpactExplainerData;
  t: Translations;
}

/**
 * Consistent transparent impact block: Why it helps (1 sentence), Estimated effect (tabular),
 * and Confidence (Low/Medium/High tag shown once without repeated wording).
 */
export function ImpactExplainer({ impact, t }: ImpactExplainerProps) {
  return (
    <div className="mt-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5 text-[0.875rem] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant">
      <p className="font-body text-pretty">
        <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
          {t.whyLabel}:{' '}
        </span>
        {impact.why}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="tabular-nums">
          <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
            {t.effectLabel}:{' '}
          </span>
          <span className="font-medium text-light-primary dark:text-dark-primary">
            {impact.estimatedEffect}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
            {t.confidenceLabel}:
          </span>
          <span className="inline-block px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-medium text-[0.8125rem] text-light-on-surface dark:text-dark-on-surface">
            {formatConfidenceLabel(impact.confidence)}
          </span>
        </span>
      </div>
      <p className="text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {impact.isEstimateDisclaimer}
      </p>
    </div>
  );
}
