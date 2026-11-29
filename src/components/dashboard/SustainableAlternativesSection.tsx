import type { Translations } from '../../i18n/translations';
import type { SustainableAlternative } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { AlternativeRow } from './AlternativeRow';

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

  return (
    <section aria-labelledby="sustainable-heading" className="flex flex-col gap-3">
      <h2
        id="sustainable-heading"
        className="font-headline font-semibold text-[1.25rem] leading-[1.35] text-light-on-surface dark:text-dark-on-surface"
      >
        {t.sustainableTitle}
      </h2>

      <div className="rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
        {alternatives.map((alt, idx) => (
          <AlternativeRow
            key={`alt-${String(idx)}-${alt.category}`}
            alt={alt}
            idx={idx}
            onSelectDetail={onSelectDetail}
          />
        ))}
      </div>
    </section>
  );
}
