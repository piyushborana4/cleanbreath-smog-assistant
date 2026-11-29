import type { ContrastPair } from './contrastMath';

const AQI_BANDS: readonly (readonly [string, string])[] = [
  ['good', 'Good'],
  ['moderate', 'Moderate'],
  ['sensitive', 'Sensitive'],
  ['unhealthy', 'Unhealthy'],
  ['very-unhealthy', 'Very Unhealthy'],
  ['severe', 'Severe'],
];

function textPair(mode: 'light' | 'dark', label: string, fgToken: string, bgToken: string): ContrastPair {
  return { mode, label, fgToken, bgToken, kind: 'text', minRatio: 4.5 };
}

function uiPair(mode: 'light' | 'dark', label: string, fgToken: string, bgToken: string): ContrastPair {
  return { mode, label, fgToken, bgToken, kind: 'ui', minRatio: 3 };
}

function buildAqiAndGaugePairs(mode: 'light' | 'dark'): ContrastPair[] {
  const prefix = mode === 'dark' ? 'Dark ' : '';
  const aqiPairs = AQI_BANDS.map(([slug, title]) =>
    textPair(
      mode,
      `${prefix}AQI ${title} text on tint`,
      `--color-${mode}-aqi-${slug}`,
      `--color-${mode}-aqi-${slug}-bg`,
    ),
  );
  const gaugePairs = AQI_BANDS.map(([slug, title]) =>
    uiPair(
      mode,
      `Gauge ${title} arc on ${prefix}Surface`,
      `--gauge-${slug}`,
      `--color-${mode}-surface`,
    ),
  );
  return [...aqiPairs, ...gaugePairs];
}

const LIGHT_BG = '--color-light-background';
const LIGHT_SURFACE = '--color-light-surface';
const DARK_BG = '--color-dark-background';
const DARK_SURFACE = '--color-dark-surface';

/**
 * Full WCAG 2.2 AA contrast pair suite across light and dark CleanBreath palettes.
 */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  textPair('light', 'Ink on Background', '--color-light-on-surface', LIGHT_BG),
  textPair('light', 'Muted ink on Background', '--color-light-on-surface-variant', LIGHT_BG),
  textPair('light', 'Ink on Surface', '--color-light-on-surface', LIGHT_SURFACE),
  textPair('light', 'Muted ink on Surface', '--color-light-on-surface-variant', LIGHT_SURFACE),
  textPair('light', 'Muted ink on Subtle Container', '--color-light-on-surface-variant', '--color-light-surface-container-low'),
  textPair('light', 'Accent link/text on Background', '--color-light-primary', LIGHT_BG),
  textPair('light', 'Accent link/text on Surface', '--color-light-primary', LIGHT_SURFACE),
  textPair('light', 'On-accent on Accent', '--color-light-on-primary', '--color-light-primary'),
  textPair('light', 'Accent on Accent-soft', '--color-light-on-secondary-container', '--color-light-secondary-container'),
  textPair('light', 'Error text on Error container', '--color-light-on-error-container', '--color-light-error-container'),
  textPair('light', 'Error text on Surface', '--color-light-error', LIGHT_SURFACE),
  uiPair('light', 'UI border on Background', '--color-light-outline', LIGHT_BG),
  uiPair('light', 'UI border on Surface', '--color-light-outline', LIGHT_SURFACE),
  ...buildAqiAndGaugePairs('light'),

  textPair('dark', 'Ink on Dark Background', '--color-dark-on-surface', DARK_BG),
  textPair('dark', 'Muted ink on Dark Background', '--color-dark-on-surface-variant', DARK_BG),
  textPair('dark', 'Ink on Dark Surface', '--color-dark-on-surface', DARK_SURFACE),
  textPair('dark', 'Muted ink on Dark Surface', '--color-dark-on-surface-variant', DARK_SURFACE),
  textPair('dark', 'Muted ink on Dark Container', '--color-dark-on-surface-variant', '--color-dark-surface-container'),
  textPair('dark', 'Accent link/text on Dark Background', '--color-dark-primary', DARK_BG),
  textPair('dark', 'Accent link/text on Dark Surface', '--color-dark-primary', DARK_SURFACE),
  textPair('dark', 'On-accent on Dark Accent', '--color-dark-on-primary', '--color-dark-primary'),
  textPair('dark', 'On-accent-soft on Dark Accent-soft', '--color-dark-on-secondary-container', '--color-dark-secondary-container'),
  textPair('dark', 'Error text on Dark Error container', '--color-dark-on-error-container', '--color-dark-error-container'),
  textPair('dark', 'Error text on Dark Surface', '--color-dark-error', DARK_SURFACE),
  uiPair('dark', 'UI border on Dark Background', '--color-dark-outline', DARK_BG),
  uiPair('dark', 'UI border on Dark Surface', '--color-dark-outline', DARK_SURFACE),
  ...buildAqiAndGaugePairs('dark'),
];
