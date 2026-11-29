import type { AqiCategory } from '../../shared/schemas/aqi.schema';

/**
 * Maps an AQI severity category to the exact public-health text-on-tint CSS tokens,
 * meaningful status icon name, and concise category label.
 */
export function getAqiBannerStyle(category: AqiCategory): {
  badgeClasses: string;
  iconName: string;
  shortLabel: string;
} {
  switch (category) {
    case 'good':
      return {
        badgeClasses:
          'bg-light-aqi-good-bg dark:bg-dark-aqi-good-bg text-light-aqi-good dark:text-dark-aqi-good',
        iconName: 'check_circle',
        shortLabel: 'Good',
      };
    case 'moderate':
      return {
        badgeClasses:
          'bg-light-aqi-moderate-bg dark:bg-dark-aqi-moderate-bg text-light-aqi-moderate dark:text-dark-aqi-moderate',
        iconName: 'info',
        shortLabel: 'Moderate',
      };
    case 'sensitive':
      return {
        badgeClasses:
          'bg-light-aqi-sensitive-bg dark:bg-dark-aqi-sensitive-bg text-light-aqi-sensitive dark:text-dark-aqi-sensitive',
        iconName: 'masks',
        shortLabel: 'Sensitive',
      };
    case 'unhealthy':
      return {
        badgeClasses:
          'bg-light-aqi-unhealthy-bg dark:bg-dark-aqi-unhealthy-bg text-light-aqi-unhealthy dark:text-dark-aqi-unhealthy',
        iconName: 'warning',
        shortLabel: 'Unhealthy',
      };
    case 'very_unhealthy':
      return {
        badgeClasses:
          'bg-light-aqi-very-unhealthy-bg dark:bg-dark-aqi-very-unhealthy-bg text-light-aqi-very-unhealthy dark:text-dark-aqi-very-unhealthy',
        iconName: 'warning',
        shortLabel: 'Very unhealthy',
      };
    case 'severe':
      return {
        badgeClasses:
          'bg-light-aqi-severe-bg dark:bg-dark-aqi-severe-bg text-light-aqi-severe dark:text-dark-aqi-severe',
        iconName: 'error',
        shortLabel: 'Severe',
      };
  }
}

/**
 * Maps a routine period to display label and icon name (for detail view compatibility).
 */
export function getPeriodMeta(period: 'morning' | 'afternoon' | 'evening'): {
  label: string;
  icon: string;
} {
  if (period === 'morning') {
    return { label: 'Morning', icon: 'schedule' };
  }
  if (period === 'afternoon') {
    return { label: 'Afternoon', icon: 'schedule' };
  }
  return { label: 'Evening', icon: 'schedule' };
}

/**
 * Maps a sustainable alternative category to a meaningful label.
 */
export function getAlternativeIcon(
  category: 'transport' | 'waste' | 'cooking_energy' | 'community',
): string {
  switch (category) {
    case 'transport':
      return 'directions_subway';
    case 'waste':
      return 'compost';
    case 'cooking_energy':
      return 'kitchen';
    case 'community':
      return 'groups';
  }
}
