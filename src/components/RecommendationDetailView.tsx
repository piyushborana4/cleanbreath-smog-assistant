import type { Translations } from '../i18n/translations';
import type { ImpactExplainer } from '../shared/schemas/plan.schema';
import { DetailHeader } from './detail/DetailHeader';
import { DetailHeroCard } from './detail/DetailHeroCard';
import { DetailMetadataSection } from './detail/DetailMetadataSection';
import { ImpactProgressSection } from './detail/ImpactProgressSection';

export interface RecommendationDetailItem {
  id: string;
  badgeText: string;
  badgeIcon: string;
  title: string;
  description: string;
  extraNote?: string;
  costLabel?: string;
  timingOrDifficulty?: string;
  impact: ImpactExplainer;
  returnTab: 'dashboard' | 'hacks';
}

interface RecommendationDetailViewProps {
  item: RecommendationDetailItem;
  isDone: boolean;
  theme: 'light' | 'dark';
  t: Translations;
  onToggleDone: (id: string) => void;
  onBack: () => void;
  onToggleTheme: () => void;
  onOpenDisclaimer?: () => void;
}

/**
 * Editorial Recommendation Detail view with impact progress, metadata, and escalation notice.
 */
export function RecommendationDetailView({
  item,
  isDone,
  theme,
  t,
  onToggleDone,
  onBack,
  onToggleTheme,
  onOpenDisclaimer,
}: RecommendationDetailViewProps) {
  return (
    <div className="min-h-screen flex flex-col max-w-[720px] mx-auto">
      <DetailHeader theme={theme} onBack={onBack} onToggleTheme={onToggleTheme} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 px-4 py-6 flex flex-col gap-6 focus:outline-none"
      >
        <DetailHeroCard item={item} isDone={isDone} onToggleDone={onToggleDone} />
        <ImpactProgressSection impact={item.impact} t={t} />
        <DetailMetadataSection item={item} t={t} />
      </main>

      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-4 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span>{t.disclaimerBar}</span>
        {onOpenDisclaimer && (
          <button
            type="button"
            onClick={onOpenDisclaimer}
            className="min-h-[44px] inline-flex items-center font-medium text-light-primary dark:text-dark-primary underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-[6px]"
          >
            {t.notMedicalAdviceLink}
          </button>
        )}
      </footer>
    </div>
  );
}
