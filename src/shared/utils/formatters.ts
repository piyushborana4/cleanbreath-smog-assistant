import type { ConfidenceLevel } from '../schemas/plan.schema';

const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

/**
 * Formats a confidence enum (`low` | `medium` | `high`) into a display label.
 */
export function formatConfidenceLabel(confidence: ConfidenceLevel): string {
  return CONFIDENCE_LABELS[confidence];
}

/**
 * Extracts a bounded percentage magnitude (10..95) from an estimated-effect string
 * for visual progress bars in detail views.
 */
export function parsePercentEstimate(effect: string): number {
  const match = /(\d{1,3})\s*%/.exec(effect);
  return match ? Math.max(10, Math.min(95, Number(match[1]))) : 30;
}

/**
 * Formats snake_case category tokens into human-readable labels.
 */
export function formatCategoryLabel(rawCategory: string): string {
  return rawCategory.replaceAll('_', ' ');
}
