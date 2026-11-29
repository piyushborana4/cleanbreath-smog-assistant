import type { ConfidenceLevel, PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';

/**
 * Display row model pairing a guidance summary with its drill-down detail item.
 */
export interface GuidanceRowModel {
  key: string;
  label: string;
  title: string;
  body: string;
  effect: string;
  confidence: ConfidenceLevel;
  detail: RecommendationDetailItem;
}

/**
 * Converts a daily plan's outdoor window, mask, and ventilation sections into uniform list rows.
 */
export function buildPlanGuidanceRows(plan: PersonalizedDailyPlan): GuidanceRowModel[] {
  return [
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
}
