import type { ConfidenceLevel, PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { RecommendationDetailItem } from '../RecommendationDetailView';

export interface GuidanceRowModel {
  key: string;
  label: string;
  title: string;
  body: string;
  effect: string;
  confidence: ConfidenceLevel;
  detail: RecommendationDetailItem;
}

function buildOutdoorRow(outdoor: PersonalizedDailyPlan['outdoorWindow']): GuidanceRowModel {
  return {
    key: 'outdoor',
    label: `Outdoor window · ${outdoor.recommendedWindow}`,
    title: `Avoid ${outdoor.avoidWindow}`,
    body: outdoor.guidance,
    effect: outdoor.impact.estimatedEffect,
    confidence: outdoor.impact.confidence,
    detail: {
      id: 'guide-outdoor-window',
      badgeText: 'Outdoor activity window',
      badgeIcon: 'schedule',
      title: `Best window: ${outdoor.recommendedWindow}`,
      description: outdoor.guidance,
      extraNote: `Peak pollution to avoid: ${outdoor.avoidWindow}`,
      costLabel: 'No cost',
      timingOrDifficulty: outdoor.recommendedWindow,
      impact: outdoor.impact,
      returnTab: 'dashboard',
    },
  };
}

function buildMaskRow(mask: PersonalizedDailyPlan['maskGuidance']): GuidanceRowModel {
  return {
    key: 'mask',
    label: 'Mask guidance',
    title: mask.recommendedType,
    body: mask.fitNote,
    effect: mask.impact.estimatedEffect,
    confidence: mask.impact.confidence,
    detail: {
      id: 'guide-mask',
      badgeText: 'Mask guidance',
      badgeIcon: 'masks',
      title: mask.recommendedType,
      description: mask.fitNote,
      extraNote: `Priority: ${mask.whoNeedsItMost}`,
      costLabel: 'Personal gear',
      timingOrDifficulty: 'Outdoors',
      impact: mask.impact,
      returnTab: 'dashboard',
    },
  };
}

function buildCookingRow(cooking: PersonalizedDailyPlan['cookingAndVentilation']): GuidanceRowModel {
  return {
    key: 'cooking',
    label: 'Cooking and ventilation',
    title: cooking.bestVentilationTime,
    body: cooking.cookingTips,
    effect: cooking.impact.estimatedEffect,
    confidence: cooking.impact.confidence,
    detail: {
      id: 'guide-cooking-ventilation',
      badgeText: 'Cooking and ventilation',
      badgeIcon: 'kitchen',
      title: `Ventilate: ${cooking.bestVentilationTime}`,
      description: cooking.cookingTips,
      costLabel: 'No cost',
      timingOrDifficulty: cooking.bestVentilationTime,
      impact: cooking.impact,
      returnTab: 'dashboard',
    },
  };
}

/**
 * Converts a daily plan's outdoor window, mask, and ventilation sections into uniform list rows.
 */
export function buildPlanGuidanceRows(plan: PersonalizedDailyPlan): GuidanceRowModel[] {
  return [
    buildOutdoorRow(plan.outdoorWindow),
    buildMaskRow(plan.maskGuidance),
    buildCookingRow(plan.cookingAndVentilation),
  ];
}
