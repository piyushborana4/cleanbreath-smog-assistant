import { useMemo } from 'react';
import { AQI_THRESHOLDS } from '../shared/constants';
import type { AqiCategory } from '../shared/schemas/aqi.schema';
import type { Language } from '../shared/schemas/profile.schema';
import { AqiGaugeFigcaption } from './aqi/AqiGaugeFigcaption';
import { AqiGaugeTicks } from './aqi/AqiGaugeTicks';
import {
  GAUGE_BANDS,
  GAUGE_GEOMETRY,
  aqiAngleScale,
  buildGaugeSegments,
  buildGaugeTicks,
} from './aqi/gaugeData';
import { useGaugeNeedleAnimation } from './aqi/useGaugeNeedleAnimation';

export interface AqiGaugeProps {
  aqi: number;
  category: AqiCategory;
  categoryLabel: string;
  language?: Language;
}

/**
 * Semi-circular D3.js AQI gauge showing US-EPA severity bands and needle indicator.
 */
export function AqiGauge({ aqi, category, categoryLabel, language = 'en' }: AqiGaugeProps) {
  const clampedAqi = Math.max(AQI_THRESHOLDS.MIN, Math.min(AQI_THRESHOLDS.MAX, Math.round(aqi)));
  const targetAngleDeg = (aqiAngleScale(clampedAqi) * 180) / Math.PI;
  const { needleRef } = useGaugeNeedleAnimation(targetAngleDeg);

  const segments = useMemo(() => buildGaugeSegments(category), [category]);
  const tickPositions = useMemo(() => buildGaugeTicks(), []);
  const activeBand = GAUGE_BANDS.find((b) => b.category === category) ?? GAUGE_BANDS[0];

  const ariaLabel =
    language === 'hi'
      ? `वायु गुणवत्ता सूचकांक गेज: ${clampedAqi} (0 से 500 स्केल पर), श्रेणी ${categoryLabel}`
      : `Air Quality Index gauge: ${clampedAqi} on 0 to 500 scale, ${categoryLabel}`;

  return (
    <figure className="flex flex-col items-center gap-1 shrink-0 m-0">
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${GAUGE_GEOMETRY.VIEW_WIDTH} ${GAUGE_GEOMETRY.VIEW_HEIGHT}`}
        className="w-full max-w-[232px] h-auto"
      >
        <g transform={`translate(${GAUGE_GEOMETRY.CENTER_X}, ${GAUGE_GEOMETRY.CENTER_Y})`}>
          {segments.map((seg) => (
            <path
              key={seg.category}
              d={seg.pathData}
              fill={seg.colorVar}
              fillOpacity={seg.isActive ? 1 : 0.28}
              stroke={seg.isActive ? 'var(--gauge-needle)' : 'none'}
              strokeWidth={seg.isActive ? 1.5 : 0}
              data-aqi-band={seg.category}
              data-active={seg.isActive ? 'true' : 'false'}
            />
          ))}

          <AqiGaugeTicks ticks={tickPositions} />

          <g ref={needleRef} transform={`rotate(${targetAngleDeg.toFixed(2)})`}>
            <polygon
              points={`-3.5,0 0,-${GAUGE_GEOMETRY.NEEDLE_LENGTH} 3.5,0`}
              fill="var(--gauge-needle)"
            />
            <circle cx={0} cy={0} r={6.5} fill="var(--gauge-needle)" />
            <circle cx={0} cy={0} r={2.75} fill="var(--gauge-hub-inner)" />
          </g>

          <text
            x={0}
            y={24}
            textAnchor="middle"
            fill="var(--gauge-needle)"
            className="font-body tabular-nums text-[14px] font-semibold"
          >
            AQI {clampedAqi}
          </text>
        </g>
      </svg>

      <AqiGaugeFigcaption activeBand={activeBand} language={language} />
    </figure>
  );
}
