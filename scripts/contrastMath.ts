/**
 * Single WCAG 2.2 AA contrast pair check specification.
 */
export interface ContrastPair {
  mode: 'light' | 'dark';
  label: string;
  fgToken: string;
  bgToken: string;
  kind: 'text' | 'ui';
  minRatio: number;
}

/**
 * Extracted CSS custom property hex color maps for theme, light, and dark scopes.
 */
export interface ParsedCssTokens {
  theme: Record<string, string>;
  lightVars: Record<string, string>;
  darkVars: Record<string, string>;
}

function extractTokenBlock(block: string | undefined): Record<string, string> {
  const target: Record<string, string> = {};
  if (!block) return target;
  const re = /(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g;
  let match: RegExpExecArray | null = re.exec(block);
  while (match) {
    const key = match[1];
    const val = match[2];
    if (key && val) target[key] = val.toLowerCase();
    match = re.exec(block);
  }
  return target;
}

/**
 * Parses hex custom properties from `@theme`, `:root`, and `.dark` blocks in `src/index.css`.
 */
export function parseHexTokens(cssContent: string): ParsedCssTokens {
  const themeMatch = /@theme\s*\{([\s\S]*?)\}/.exec(cssContent);
  const rootMatch = /:root\s*\{([\s\S]*?)\}/.exec(cssContent);
  const darkMatch = /\.dark\s*\{([\s\S]*?)\}/.exec(cssContent);
  return {
    theme: extractTokenBlock(themeMatch?.[1]),
    lightVars: extractTokenBlock(rootMatch?.[1]),
    darkVars: extractTokenBlock(darkMatch?.[1]),
  };
}

function hexToRgb(hex: string): readonly [number, number, number] {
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

/**
 * Computes WCAG 2.2 contrast ratio `(L1 + 0.05) / (L2 + 0.05)` between two 6-digit hex colors.
 */
export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
