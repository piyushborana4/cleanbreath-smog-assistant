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

/**
 * Formats ISO timestamp into friendly relative updated time.
 */
export function formatUpdatedAgo(fetchedAt: string): string {
  const ts = Date.parse(fetchedAt);
  if (Number.isNaN(ts)) return 'Updated recently';
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60_000));
  if (diffMin < 1) return 'Updated just now';
  if (diffMin < 60) return `Updated ${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  return diffHr < 24 ? `Updated ${diffHr} hr ago` : `Updated ${new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}
