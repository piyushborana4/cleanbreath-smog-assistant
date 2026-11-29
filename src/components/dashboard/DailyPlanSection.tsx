import type { Translations } from '../../i18n/translations';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import { formatConfidenceLabel } from '../../shared/utils/formatters';
import { ImpactExplainer } from '../ImpactExplainer';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { getPeriodMeta } from './dashboardMeta';
import { buildPlanGuidanceRows } from './planDetailAdapters';
import { PlanListRow } from './PlanListRow';

interface DailyPlanSectionProps {
  plan: PersonalizedDailyPlan;
  cloudStatus: string | null;
  completedIds: Record<string, boolean>;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
  onSavePlan: () => void;
}

function ImpactSummaryLine({
  effect,
  confidence,
}: {
  effect: string;
  confidence: 'low' | 'medium' | 'high';
}) {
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
  const guidanceRows = buildPlanGuidanceRows(plan);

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
          return (
            <PlanListRow
              key={routine.period}
              label={meta.label}
              highlightLabel
              isDone={Boolean(completedIds[itemId])}
              title={routine.title}
              body={routine.action}
              footer={
                index === 0 ? (
                  <ImpactExplainer impact={routine.impact} t={t} />
                ) : (
                  <ImpactSummaryLine
                    effect={routine.impact.estimatedEffect}
                    confidence={routine.impact.confidence}
                  />
                )
              }
              onClick={() => { onSelectDetail({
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
                }); }
              }
            />
          );
        })}

        {guidanceRows.map((row) => (
          <PlanListRow
            key={row.key}
            label={row.label}
            title={row.title}
            body={row.body}
            footer={<ImpactSummaryLine effect={row.effect} confidence={row.confidence} />}
            onClick={() => { onSelectDetail(row.detail); }}
          />
        ))}
      </div>
    </section>
  );
}
