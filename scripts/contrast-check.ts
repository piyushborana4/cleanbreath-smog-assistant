import fs from 'node:fs';
import path from 'node:path';
import { contrastRatio, parseHexTokens, type ContrastPair, type ParsedCssTokens } from './contrastMath';
import { CONTRAST_PAIRS } from './contrastPairs';

function evaluatePair(pair: ContrastPair, tokens: ParsedCssTokens): { ok: boolean; line: string } {
  const palette =
    pair.mode === 'light'
      ? { ...tokens.theme, ...tokens.lightVars }
      : { ...tokens.theme, ...tokens.darkVars };
  const fgHex = palette[pair.fgToken];
  const bgHex = palette[pair.bgToken];

  if (!fgHex || !bgHex) {
    return {
      ok: false,
      line: `| ${pair.mode} | ${pair.label} | ${pair.fgToken} (missing) | ${pair.bgToken} | - | ${String(pair.minRatio)}:1 | FAIL |`,
    };
  }

  const ratio = contrastRatio(fgHex, bgHex);
  const ok = ratio >= pair.minRatio;
  return {
    ok,
    line: `| ${pair.mode} | ${pair.label} | \`${fgHex}\` | \`${bgHex}\` | ${ratio.toFixed(2)}:1 | >= ${String(pair.minRatio)}:1 | ${ok ? 'PASS' : 'FAIL'} |`,
  };
}

function runContrastCheck(): void {
  const cssPath = path.resolve(import.meta.dirname, '..', 'src', 'index.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  const tokens = parseHexTokens(css);

  let failures = 0;
  process.stdout.write('| Mode | Pair | Foreground | Background | Ratio | Threshold | Status |\n');
  process.stdout.write('| :--- | :--- | :--- | :--- | ---: | ---: | :--- |\n');

  for (const pair of CONTRAST_PAIRS) {
    const result = evaluatePair(pair, tokens);
    if (!result.ok) failures += 1;
    process.stdout.write(`${result.line}\n`);
  }

  process.stdout.write(
    `\nChecked ${String(CONTRAST_PAIRS.length)} WCAG 2.2 AA contrast pairs: ${String(failures)} failure(s).\n`,
  );
  if (failures > 0) {
    process.exitCode = 1;
  }
}

runContrastCheck();
