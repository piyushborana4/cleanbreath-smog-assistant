import { arc as d3Arc, scaleLinear, type DefaultArcObject } from 'd3';
import type { AqiCategory } from '../../shared/schemas/aqi.schema';

/**
 * Visual band definition for the US-EPA semicircular AQI gauge.
 */
export interface GaugeBand {
  category: AqiCategory;
  min: number;
  max: number;
  rangeText: string;
  shortEn: string;
  shortHi: string;
  colorVar: string;
}

/**
 * US-EPA AQI bands ordered from Good (0–50) to Severe (301–500).
 */
export const GAUGE_BANDS: readonly GaugeBand[] = [
  {
    category: 'good',
    min: 0,
    max: 50,
    rangeText: '0–50',
    shortEn: 'Good',
    shortHi: 'अच्छा',
    colorVar: 'var(--gauge-good)',
  },
  {
    category: 'moderate',
    min: 50,
    max: 100,
    rangeText: '51–100',
    shortEn: 'Mod',
    shortHi: 'सामान्य',
    colorVar: 'var(--gauge-moderate)',
  },
  {
    category: 'sensitive',
    min: 100,
    max: 150,
    rangeText: '101–150',
    shortEn: 'Sens',
    shortHi: 'संवेदनशील',
    colorVar: 'var(--gauge-sensitive)',
  },
  {
    category: 'unhealthy',
    min: 150,
    max: 200,
    rangeText: '151–200',
    shortEn: 'Poor',
    shortHi: 'अस्वस्थ',
    colorVar: 'var(--gauge-unhealthy)',
  },
  {
    category: 'very_unhealthy',
    min: 200,
    max: 300,
    rangeText: '201–300',
    shortEn: 'V. Poor',
    shortHi: 'बेहद अस्वस्थ',
    colorVar: 'var(--gauge-very-unhealthy)',
  },
  {
    category: 'severe',
    min: 300,
    max: 500,
    rangeText: '301–500',
    shortEn: 'Severe',
    shortHi: 'गंभीर',
    colorVar: 'var(--gauge-severe)',
  },
] as const;

/**
 * Geometric constants controlling gauge viewport, radii, and tick scale.
 */
export const GAUGE_GEOMETRY = {
  VIEW_WIDTH: 280,
  VIEW_HEIGHT: 174,
  CENTER_X: 140,
  CENTER_Y: 140,
  BASE_INNER_RADIUS: 76,
  BASE_OUTER_RADIUS: 96,
  ACTIVE_INNER_RADIUS: 72,
  ACTIVE_OUTER_RADIUS: 102,
  NEEDLE_LENGTH: 66,
  TICKS: [0, 50, 100, 150, 200, 300, 500] as const,
} as const;

/**
 * Piecewise linear scale mapping AQI values (0..500) to radians (-π/2..π/2).
 */
export const aqiAngleScale = scaleLinear<number, number>()
  .domain([0, 50, 100, 150, 200, 300, 500])
  .range([-Math.PI / 2, -Math.PI / 3, -Math.PI / 6, 0, Math.PI / 6, Math.PI / 3, Math.PI / 2])
  .clamp(true);

/**
 * Computes SVG arc paths for all 6 AQI severity bands with the active band expanded.
 */
export function buildGaugeSegments(category: AqiCategory) {
  const baseArcGen = d3Arc<DefaultArcObject>()
    .innerRadius(GAUGE_GEOMETRY.BASE_INNER_RADIUS)
    .outerRadius(GAUGE_GEOMETRY.BASE_OUTER_RADIUS)
    .padAngle(0.024)
    .cornerRadius(2);

  const activeArcGen = d3Arc<DefaultArcObject>()
    .innerRadius(GAUGE_GEOMETRY.ACTIVE_INNER_RADIUS)
    .outerRadius(GAUGE_GEOMETRY.ACTIVE_OUTER_RADIUS)
    .padAngle(0.024)
    .cornerRadius(3);

  return GAUGE_BANDS.map((band) => {
    const startAngle = aqiAngleScale(band.min);
    const endAngle = aqiAngleScale(band.max);
    const isActive = band.category === category;
    const arcInput: DefaultArcObject = {
      innerRadius: isActive
        ? GAUGE_GEOMETRY.ACTIVE_INNER_RADIUS
        : GAUGE_GEOMETRY.BASE_INNER_RADIUS,
      outerRadius: isActive
        ? GAUGE_GEOMETRY.ACTIVE_OUTER_RADIUS
        : GAUGE_GEOMETRY.BASE_OUTER_RADIUS,
      startAngle,
      endAngle,
    };
    const pathData = (isActive ? activeArcGen(arcInput) : baseArcGen(arcInput)) ?? '';
    return { ...band, isActive, pathData };
  });
}

/**
 * Computes tick line endpoints and numeric label coordinates along the gauge perimeter.
 */
export function buildGaugeTicks() {
  const labelRadius = GAUGE_GEOMETRY.ACTIVE_OUTER_RADIUS + 14;
  const tickInner = GAUGE_GEOMETRY.BASE_INNER_RADIUS - 4;
  const tickOuter = GAUGE_GEOMETRY.BASE_INNER_RADIUS - 1;

  return GAUGE_GEOMETRY.TICKS.map((value) => {
    const rad = aqiAngleScale(value);
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    return {
      value,
      x1: sin * tickInner,
      y1: -cos * tickInner,
      x2: sin * tickOuter,
      y2: -cos * tickOuter,
      labelX: sin * labelRadius,
      labelY: -cos * labelRadius + 3,
    };
  });
}

/**
 * Checks user reduced-motion preference from CSS class toggle or OS media query.
 */
export function isReducedMotionPreferred(): boolean {
  const hasClass =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('reduce-motion');
  const hasMedia =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return hasClass || hasMedia;
}
