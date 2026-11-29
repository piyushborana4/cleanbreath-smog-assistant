import type { Translations } from '../../i18n/translations';
import type { DailyRoutineItem } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';

interface WhatToDoNowBannerProps {
  firstRoutine: DailyRoutineItem | undefined;
  fallbackGuidance: string | undefined;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
}

/**
 * Concise single-action summary banner directly below the live AQI hero.
 */
export function WhatToDoNowBanner({
  firstRoutine,
  fallbackGuidance,
  t,
  onSelectDetail,
}: WhatToDoNowBannerProps) {
  if (!firstRoutine && !fallbackGuidance) return null;

  return (
    <section
      aria-labelledby="what-now-heading"
      className="px-4 py-3 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex-1 min-w-0">
        <h2
          id="what-now-heading"
          className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {t.whatToDoNowLabel}
        </h2>
        <p className="font-body text-[1rem] text-light-on-surface dark:text-dark-on-surface">
          {firstRoutine ? firstRoutine.title : fallbackGuidance}
          {firstRoutine && (
            <span className="font-medium text-light-primary dark:text-dark-primary tabular-nums">
              {' '}
              — {firstRoutine.impact.estimatedEffect}
            </span>
          )}
        </p>
      </div>
      {firstRoutine && (
        <button
          type="button"
          onClick={() => { onSelectDetail({
              id: `routine-${firstRoutine.period}`,
              badgeText: `${firstRoutine.period} routine`,
              badgeIcon: 'schedule',
              title: firstRoutine.title,
              description: firstRoutine.action,
              extraNote: `Commute guidance: ${firstRoutine.commuteGuidance}`,
              costLabel: 'Daily routine',
              timingOrDifficulty: firstRoutine.period,
              impact: firstRoutine.impact,
              returnTab: 'dashboard',
            }); }
          }
          className="min-h-[44px] px-3 rounded-[8px] font-label text-[0.875rem] font-medium text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          Details
        </button>
      )}
    </section>
  );
}
