import type { Translations } from '../../i18n/translations';
import type { SustainableAlternative } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { getAlternativeIcon } from './dashboardMeta';

interface SustainableAlternativesSectionProps {
  alternatives: SustainableAlternative[];
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
}

/**
 * Renders low-emission sustainable alternatives in a clean hairline-divided list.
 */
export function SustainableAlternativesSection({
  alternatives,
  t,
  onSelectDetail,
}: SustainableAlternativesSectionProps) {
  if (alternatives.length === 0) return null;

  const confidenceLabel = (c: 'low' | 'medium' | 'high') =>
    c === 'high' ? 'High' : c === 'medium' ? 'Medium' : 'Low';

  return (
    <section aria-labelledby="sustainable-heading" className="flex flex-col gap-3">
      <h2
        id="sustainable-heading"
        className="font-headline font-semibold text-[1.25rem] leading-[1.35] text-light-on-surface dark:text-dark-on-surface"
      >
        {t.sustainableTitle}
      </h2>

      <div className="rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
        {alternatives.map((alt, idx) => {
          const itemId = `alt-${idx}-${alt.category}`;
          const categoryLabel = alt.category.replace('_', ' ');
          return (
            <button
              key={itemId}
              type="button"
              onClick={() =>
                onSelectDetail({
                  id: itemId,
                  badgeText: categoryLabel,
                  badgeIcon: getAlternativeIcon(alt.category),
                  title: alt.title,
                  description: alt.action,
                  costLabel: 'Lower-emission option',
                  timingOrDifficulty: 'Daily choice',
                  impact: alt.impact,
                  returnTab: 'dashboard',
                })
              }
              className="w-full px-4 py-4 flex items-start justify-between gap-4 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <span className="font-label text-[0.8125rem] font-medium capitalize text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {categoryLabel}
                </span>
                <h3 className="font-headline font-semibold text-[1.0625rem] leading-[1.4] text-light-on-surface dark:text-dark-on-surface">
                  {alt.title}
                </h3>
                <p className="font-body text-[0.875rem] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {alt.action}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[0.8125rem]">
                  <span className="font-medium text-light-primary dark:text-dark-primary tabular-nums">
                    {alt.impact.estimatedEffect}
                  </span>
                  <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-medium text-light-on-surface dark:text-dark-on-surface">
                    {confidenceLabel(alt.impact.confidence)}
                  </span>
                </div>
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
      </div>
    </section>
  );
}
