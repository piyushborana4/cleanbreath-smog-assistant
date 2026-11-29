import type { Translations } from '../../i18n/translations';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import { ImpactExplainer } from '../ImpactExplainer';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { getPeriodMeta } from './dashboardMeta';
import { ImpactSummaryLine } from './ImpactSummaryLine';
import { PlanListRow } from './PlanListRow';

interface DailyRoutinesListProps {
  routines: PersonalizedDailyPlan['routines'];
  completedIds: Record<string, boolean>;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
}

/**
 * List rows for Morning, Afternoon, and Evening personalized routines.
 */
export function DailyRoutinesList({
  routines,
  completedIds,
  t,
  onSelectDetail,
}: DailyRoutinesListProps) {
  return (
    <>
      {routines.map((routine, index) => {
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
            onClick={() => {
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
              });
            }}
          />
        );
      })}
    </>
  );
}
