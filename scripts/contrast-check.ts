import fs from 'node:fs';
import path from 'node:path';

interface ContrastPair {
  mode: 'light' | 'dark';
  label: string;
  fgToken: string;
  bgToken: string;
  kind: 'text' | 'ui';
  minRatio: number;
}

function parseHexTokens(cssContent: string): {
  theme: Record<string, string>;
  lightVars: Record<string, string>;
  darkVars: Record<string, string>;
} {
  const theme: Record<string, string> = {};
  const lightVars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};

  const themeMatch = cssContent.match(/@theme\s*\{([\s\S]*?)\}/);
  const rootMatch = cssContent.match(/:root\s*\{([\s\S]*?)\}/);
  const darkMatch = cssContent.match(/\.dark\s*\{([\s\S]*?)\}/);

  const extract = (block: string | undefined, target: Record<string, string>) => {
    if (!block) return;
    const re = /(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g;
    let match: RegExpExecArray | null = re.exec(block);
    while (match) {
      const key = match[1];
      const val = match[2];
      if (key && val) target[key] = val.toLowerCase();
      match = re.exec(block);
    }
  };

  extract(themeMatch?.[1], theme);
  extract(rootMatch?.[1], lightVars);
  extract(darkMatch?.[1], darkVars);

  return { theme, lightVars, darkVars };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const PAIRS: ContrastPair[] = [
  // Light mode text pairs
  {
    mode: 'light',
    label: 'Ink on Background',
    fgToken: '--color-light-on-surface',
    bgToken: '--color-light-background',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Muted ink on Background',
    fgToken: '--color-light-on-surface-variant',
    bgToken: '--color-light-background',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Ink on Surface',
    fgToken: '--color-light-on-surface',
    bgToken: '--color-light-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Muted ink on Surface',
    fgToken: '--color-light-on-surface-variant',
    bgToken: '--color-light-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Muted ink on Subtle Container',
    fgToken: '--color-light-on-surface-variant',
    bgToken: '--color-light-surface-container-low',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Accent link/text on Background',
    fgToken: '--color-light-primary',
    bgToken: '--color-light-background',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Accent link/text on Surface',
    fgToken: '--color-light-primary',
    bgToken: '--color-light-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'On-accent on Accent',
    fgToken: '--color-light-on-primary',
    bgToken: '--color-light-primary',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Accent on Accent-soft',
    fgToken: '--color-light-on-secondary-container',
    bgToken: '--color-light-secondary-container',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'AQI Good text on tint',
    fgToken: '--color-light-aqi-good',
    bgToken: '--color-light-aqi-good-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'AQI Moderate text on tint',
    fgToken: '--color-light-aqi-moderate',
    bgToken: '--color-light-aqi-moderate-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'AQI Sensitive text on tint',
    fgToken: '--color-light-aqi-sensitive',
    bgToken: '--color-light-aqi-sensitive-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'AQI Unhealthy text on tint',
    fgToken: '--color-light-aqi-unhealthy',
    bgToken: '--color-light-aqi-unhealthy-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'AQI Very Unhealthy text on tint',
    fgToken: '--color-light-aqi-very-unhealthy',
    bgToken: '--color-light-aqi-very-unhealthy-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'AQI Severe text on tint',
    fgToken: '--color-light-aqi-severe',
    bgToken: '--color-light-aqi-severe-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Error text on Error container',
    fgToken: '--color-light-on-error-container',
    bgToken: '--color-light-error-container',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'light',
    label: 'Error text on Surface',
    fgToken: '--color-light-error',
    bgToken: '--color-light-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  // Light mode UI / gauge non-text graphical contrast (>= 3.0)
  {
    mode: 'light',
    label: 'UI border on Background',
    fgToken: '--color-light-outline',
    bgToken: '--color-light-background',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'UI border on Surface',
    fgToken: '--color-light-outline',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'Gauge Good arc on Surface',
    fgToken: '--gauge-good',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'Gauge Moderate arc on Surface',
    fgToken: '--gauge-moderate',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'Gauge Sensitive arc on Surface',
    fgToken: '--gauge-sensitive',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'Gauge Unhealthy arc on Surface',
    fgToken: '--gauge-unhealthy',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'Gauge Very Unhealthy arc on Surface',
    fgToken: '--gauge-very-unhealthy',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'light',
    label: 'Gauge Severe arc on Surface',
    fgToken: '--gauge-severe',
    bgToken: '--color-light-surface',
    kind: 'ui',
    minRatio: 3.0,
  },

  // Dark mode text pairs
  {
    mode: 'dark',
    label: 'Ink on Dark Background',
    fgToken: '--color-dark-on-surface',
    bgToken: '--color-dark-background',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Muted ink on Dark Background',
    fgToken: '--color-dark-on-surface-variant',
    bgToken: '--color-dark-background',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Ink on Dark Surface',
    fgToken: '--color-dark-on-surface',
    bgToken: '--color-dark-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Muted ink on Dark Surface',
    fgToken: '--color-dark-on-surface-variant',
    bgToken: '--color-dark-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Muted ink on Dark Container',
    fgToken: '--color-dark-on-surface-variant',
    bgToken: '--color-dark-surface-container',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Accent link/text on Dark Background',
    fgToken: '--color-dark-primary',
    bgToken: '--color-dark-background',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Accent link/text on Dark Surface',
    fgToken: '--color-dark-primary',
    bgToken: '--color-dark-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'On-accent on Dark Accent',
    fgToken: '--color-dark-on-primary',
    bgToken: '--color-dark-primary',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'On-accent-soft on Dark Accent-soft',
    fgToken: '--color-dark-on-secondary-container',
    bgToken: '--color-dark-secondary-container',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Dark AQI Good text on tint',
    fgToken: '--color-dark-aqi-good',
    bgToken: '--color-dark-aqi-good-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Dark AQI Moderate text on tint',
    fgToken: '--color-dark-aqi-moderate',
    bgToken: '--color-dark-aqi-moderate-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Dark AQI Sensitive text on tint',
    fgToken: '--color-dark-aqi-sensitive',
    bgToken: '--color-dark-aqi-sensitive-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Dark AQI Unhealthy text on tint',
    fgToken: '--color-dark-aqi-unhealthy',
    bgToken: '--color-dark-aqi-unhealthy-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Dark AQI Very Unhealthy text on tint',
    fgToken: '--color-dark-aqi-very-unhealthy',
    bgToken: '--color-dark-aqi-very-unhealthy-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Dark AQI Severe text on tint',
    fgToken: '--color-dark-aqi-severe',
    bgToken: '--color-dark-aqi-severe-bg',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Error text on Dark Error container',
    fgToken: '--color-dark-on-error-container',
    bgToken: '--color-dark-error-container',
    kind: 'text',
    minRatio: 4.5,
  },
  {
    mode: 'dark',
    label: 'Error text on Dark Surface',
    fgToken: '--color-dark-error',
    bgToken: '--color-dark-surface',
    kind: 'text',
    minRatio: 4.5,
  },
  // Dark mode UI / gauge non-text graphical contrast (>= 3.0)
  {
    mode: 'dark',
    label: 'UI border on Dark Background',
    fgToken: '--color-dark-outline',
    bgToken: '--color-dark-background',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'UI border on Dark Surface',
    fgToken: '--color-dark-outline',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'Gauge Good arc on Dark Surface',
    fgToken: '--gauge-good',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'Gauge Moderate arc on Dark Surface',
    fgToken: '--gauge-moderate',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'Gauge Sensitive arc on Dark Surface',
    fgToken: '--gauge-sensitive',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'Gauge Unhealthy arc on Dark Surface',
    fgToken: '--gauge-unhealthy',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'Gauge Very Unhealthy arc on Dark Surface',
    fgToken: '--gauge-very-unhealthy',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
  {
    mode: 'dark',
    label: 'Gauge Severe arc on Dark Surface',
    fgToken: '--gauge-severe',
    bgToken: '--color-dark-surface',
    kind: 'ui',
    minRatio: 3.0,
  },
];

const cssPath = path.resolve(import.meta.dirname, '..', 'src', 'index.css');
const css = fs.readFileSync(cssPath, 'utf8');
const { theme, lightVars, darkVars } = parseHexTokens(css);

let failures = 0;
console.log('| Mode | Pair | Foreground | Background | Ratio | Threshold | Status |');
console.log('| :--- | :--- | :--- | :--- | ---: | ---: | :--- |');

for (const pair of PAIRS) {
  const palette = pair.mode === 'light' ? { ...theme, ...lightVars } : { ...theme, ...darkVars };
  const fgHex = palette[pair.fgToken];
  const bgHex = palette[pair.bgToken];

  if (!fgHex || !bgHex) {
    failures += 1;
    console.log(
      `| ${pair.mode} | ${pair.label} | ${pair.fgToken} (missing) | ${pair.bgToken} | - | ${pair.minRatio}:1 | FAIL |`,
    );
    continue;
  }

  const ratio = contrastRatio(fgHex, bgHex);
  const ok = ratio >= pair.minRatio;
  if (!ok) failures += 1;

  console.log(
    `| ${pair.mode} | ${pair.label} | \`${fgHex}\` | \`${bgHex}\` | ${ratio.toFixed(2)}:1 | >= ${pair.minRatio}:1 | ${ok ? 'PASS' : 'FAIL'} |`,
  );
}

console.log(`\nChecked ${PAIRS.length} WCAG 2.2 AA contrast pairs: ${failures} failure(s).`);
if (failures > 0) {
  process.exit(1);
}
