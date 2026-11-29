import { useEffect, useMemo, useRef } from 'react';
import { interpolateNumber, select } from 'd3';
import { AQI_THRESHOLDS } from '../shared/constants';
import type { AqiCategory } from '../shared/schemas/aqi.schema';
import type { Language } from '../shared/schemas/profile.schema';
import {
  GAUGE_BANDS,
  GAUGE_GEOMETRY,
  aqiAngleScale,
  buildGaugeSegments,
  buildGaugeTicks,
  isReducedMotionPreferred,
} from './aqi/gaugeData';

/**
 * Props for the semicircular D3.js AQI severity gauge.
 */
export interface AqiGaugeProps {
  aqi: number;
  category: AqiCategory;
  categoryLabel: string;
  language?: Language;
}

/**
 * Semi-circular D3.js AQI gauge showing US-EPA severity bands, active bracket,
 * needle indicator, and tabular readout in IBM Plex Sans.
 */
export function AqiGauge({ aqi, category, categoryLabel, language = 'en' }: AqiGaugeProps) {
  const clampedAqi = Math.max(AQI_THRESHOLDS.MIN, Math.min(AQI_THRESHOLDS.MAX, Math.round(aqi)));
  const targetAngleDeg = (aqiAngleScale(clampedAqi) * 180) / Math.PI;
  const needleRef = useRef<SVGGElement | null>(null);
  const prevAngleDegRef = useRef<number>(targetAngleDeg);

  const segments = useMemo(() => buildGaugeSegments(category), [category]);
  const tickPositions = useMemo(() => buildGaugeTicks(), []);

  useEffect(() => {
    const el = needleRef.current;
    if (!el) return;

    const startDeg = prevAngleDegRef.current;
    prevAngleDegRef.current = targetAngleDeg;

    if (isReducedMotionPreferred() || startDeg === targetAngleDeg) {
      select(el).attr('transform', `rotate(${targetAngleDeg.toFixed(2)})`);
      return;
    }

    select(el)
      .interrupt()
      .transition()
      .duration(420)
      .attrTween('transform', () => {
        const interp = interpolateNumber(startDeg, targetAngleDeg);
        return (t) => `rotate(${interp(t).toFixed(2)})`;
      });
  }, [targetAngleDeg]);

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

          {tickPositions.map((tick) => (
            <g key={tick.value}>
              <line
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke="var(--gauge-tick)"
                strokeWidth={1.25}
                strokeLinecap="round"
              />
              <text
                x={tick.labelX}
                y={tick.labelY}
                textAnchor="middle"
                fill="var(--gauge-tick)"
                className="font-body tabular-nums text-[10px] font-medium"
              >
                {tick.value}
              </text>
            </g>
          ))}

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

      {activeBand && (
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
      )}
    </figure>
  );
}
