import type { Language } from '../../shared/schemas/profile.schema';
import type { GaugeBandConfig } from './gaugeData';

interface AqiGaugeFigcaptionProps {
  activeBand?: GaugeBandConfig;
  language: Language;
}

/**
 * Renders caption below AQI gauge with color swatch, localized category, and range text.
 */
export function AqiGaugeFigcaption({ activeBand, language }: AqiGaugeFigcaptionProps) {
  if (!activeBand) return null;

  return (
    <figcaption className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
      <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0" aria-hidden="true">
        <rect width="10" height="10" rx="2" fill={activeBand.colorVar} />
      </svg>
      <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
        {language === 'hi' ? activeBand.shortHi : activeBand.shortEn}
      </span>
      <span aria-hidden="true">·</span>
      <span className="tabular-nums">{activeBand.rangeText} US AQI</span>
    </figcaption>
  );
}
