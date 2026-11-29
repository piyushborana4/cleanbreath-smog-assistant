import type { GaugeTickPosition } from './gaugeData';

interface AqiGaugeTicksProps {
  ticks: GaugeTickPosition[];
}

/**
 * Renders radial tick marks and numeric labels for the AQI gauge.
 */
export function AqiGaugeTicks({ ticks }: AqiGaugeTicksProps) {
  return (
    <>
      {ticks.map((tick) => (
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
    </>
  );
}
