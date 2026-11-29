import type { Translations } from '../../i18n/translations';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { DailyRoutinesList } from './DailyRoutinesList';
import { ImpactSummaryLine } from './ImpactSummaryLine';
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

/**
 * Renders today's family plan routines and guidance in a clean hairline list.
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
        <DailyRoutinesList
          routines={plan.routines}
          completedIds={completedIds}
          t={t}
          onSelectDetail={onSelectDetail}
        />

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
