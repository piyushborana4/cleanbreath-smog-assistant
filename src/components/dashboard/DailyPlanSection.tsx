import type { Translations } from '../../i18n/translations';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import { ImpactExplainer } from '../ImpactExplainer';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { getPeriodMeta } from './dashboardMeta';

interface DailyPlanSectionProps {
  plan: PersonalizedDailyPlan;
  cloudStatus: string | null;
  completedIds: Record<string, boolean>;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
  onSavePlan: () => void;
}

/**
 * Renders today's family plan (Morning, Afternoon, Evening) and key daily guidance
 * in a clean hairline-divided editorial list without inline login prompts.
 */
export function DailyPlanSection({
  plan,
  cloudStatus,
  completedIds,
  t,
  onSelectDetail,
  onSavePlan,
}: DailyPlanSectionProps) {
  const guidanceRows: Array<{
    key: string;
    label: string;
    title: string;
    body: string;
    effect: string;
    confidence: 'low' | 'medium' | 'high';
    detail: RecommendationDetailItem;
  }> = [
    {
      key: 'outdoor',
      label: `Outdoor window · ${plan.outdoorWindow.recommendedWindow}`,
      title: `Avoid ${plan.outdoorWindow.avoidWindow}`,
      body: plan.outdoorWindow.guidance,
      effect: plan.outdoorWindow.impact.estimatedEffect,
      confidence: plan.outdoorWindow.impact.confidence,
      detail: {
        id: 'guide-outdoor-window',
        badgeText: 'Outdoor activity window',
        badgeIcon: 'schedule',
        title: `Best window: ${plan.outdoorWindow.recommendedWindow}`,
        description: plan.outdoorWindow.guidance,
        extraNote: `Peak pollution to avoid: ${plan.outdoorWindow.avoidWindow}`,
        costLabel: 'No cost',
        timingOrDifficulty: plan.outdoorWindow.recommendedWindow,
        impact: plan.outdoorWindow.impact,
        returnTab: 'dashboard',
      },
    },
    {
      key: 'mask',
      label: 'Mask guidance',
      title: plan.maskGuidance.recommendedType,
      body: plan.maskGuidance.fitNote,
      effect: plan.maskGuidance.impact.estimatedEffect,
      confidence: plan.maskGuidance.impact.confidence,
      detail: {
        id: 'guide-mask',
        badgeText: 'Mask guidance',
        badgeIcon: 'masks',
        title: plan.maskGuidance.recommendedType,
        description: plan.maskGuidance.fitNote,
        extraNote: `Priority: ${plan.maskGuidance.whoNeedsItMost}`,
        costLabel: 'Personal gear',
        timingOrDifficulty: 'Outdoors',
        impact: plan.maskGuidance.impact,
        returnTab: 'dashboard',
      },
    },
    {
      key: 'cooking',
      label: 'Cooking and ventilation',
      title: plan.cookingAndVentilation.bestVentilationTime,
      body: plan.cookingAndVentilation.cookingTips,
      effect: plan.cookingAndVentilation.impact.estimatedEffect,
      confidence: plan.cookingAndVentilation.impact.confidence,
      detail: {
        id: 'guide-cooking-ventilation',
        badgeText: 'Cooking and ventilation',
        badgeIcon: 'kitchen',
        title: `Ventilate: ${plan.cookingAndVentilation.bestVentilationTime}`,
        description: plan.cookingAndVentilation.cookingTips,
        costLabel: 'No cost',
        timingOrDifficulty: plan.cookingAndVentilation.bestVentilationTime,
        impact: plan.cookingAndVentilation.impact,
        returnTab: 'dashboard',
      },
    },
  ];

  const confidenceLabel = (c: 'low' | 'medium' | 'high') =>
    c === 'high' ? 'High' : c === 'medium' ? 'Medium' : 'Low';

  return (
    <section aria-labelledby="plan-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="plan-heading"
          className="font-headline font-semibold text-[1.25rem] leading-[1.35] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.todayPlanTitle}
        </h2>
        <button
          type="button"
          onClick={onSavePlan}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-primary dark:text-dark-primary font-label text-[0.875rem] font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {cloudStatus === 'saved' ? 'bookmark_added' : 'bookmark_add'}
          </span>
          <span>{cloudStatus === 'saved' ? t.savedSuccess : t.savePlanCloud}</span>
        </button>
      </div>

      {cloudStatus && cloudStatus !== 'saved' && (
        <p
          role="status"
          className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {cloudStatus}
        </p>
      )}

      <div className="rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
        {plan.routines.map((routine, index) => {
          const meta = getPeriodMeta(routine.period);
          const itemId = `routine-${routine.period}`;
          const isDone = Boolean(completedIds[itemId]);

          return (
            <button
              key={routine.period}
              type="button"
              onClick={() =>
                onSelectDetail({
                  id: itemId,
                  badgeText: `${meta.label} routine`,
                  badgeIcon: meta.icon,
                  title: routine.title,
                  description: routine.action,
                  extraNote: `Commute guidance: ${routine.commuteGuidance}`,
                  costLabel: 'Daily routine',
                  timingOrDifficulty: meta.label,
                  impact: routine.impact,
                  returnTab: 'dashboard',
                })
              }
              className="w-full px-4 py-4 flex items-start justify-between gap-4 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary">
                    {meta.label}
                  </span>
                  {isDone && (
                    <span className="px-2 py-0.5 rounded-[6px] bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-[0.75rem] font-medium">
                      Done
                    </span>
                  )}
                </div>
                <h3 className="font-headline font-semibold text-[1.0625rem] leading-[1.4] text-light-on-surface dark:text-dark-on-surface">
                  {routine.title}
                </h3>
                <p className="font-body text-[0.875rem] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {routine.action}
                </p>
                {index === 0 ? (
                  <ImpactExplainer impact={routine.impact} t={t} />
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[0.8125rem]">
                    <span className="font-medium text-light-primary dark:text-dark-primary tabular-nums">
                      {routine.impact.estimatedEffect}
                    </span>
                    <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-medium text-light-on-surface dark:text-dark-on-surface">
                      {confidenceLabel(routine.impact.confidence)}
                    </span>
                  </div>
                )}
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

        {guidanceRows.map((row) => (
          <button
            key={row.key}
            type="button"
            onClick={() => onSelectDetail(row.detail)}
            className="w-full px-4 py-4 flex items-start justify-between gap-4 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <span className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {row.label}
              </span>
              <h3 className="font-headline font-semibold text-[1.0625rem] leading-[1.4] text-light-on-surface dark:text-dark-on-surface">
                {row.title}
              </h3>
              <p className="font-body text-[0.875rem] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {row.body}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[0.8125rem]">
                <span className="font-medium text-light-primary dark:text-dark-primary tabular-nums">
                  {row.effect}
                </span>
                <span className="px-2 py-0.5 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-medium text-light-on-surface dark:text-dark-on-surface">
                  {confidenceLabel(row.confidence)}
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
        ))}
      </div>
    </section>
  );
}
