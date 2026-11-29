import { useEffect, useRef } from 'react';
import { interpolateNumber, select } from 'd3';
import { isReducedMotionPreferred } from './gaugeData';

/**
 * Animates needle rotation smoothly using D3 transitions with reduced-motion support.
 */
export function useGaugeNeedleAnimation(targetAngleDeg: number) {
  const needleRef = useRef<SVGGElement | null>(null);
  const prevAngleDegRef = useRef<number>(targetAngleDeg);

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

  return { needleRef };
}
