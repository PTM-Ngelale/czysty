'use client';

import { useEffect, useRef } from 'react';

/**
 * Drives the fill of a button that has turned into its own progress bar.
 * The wait has no real progress to report, so the fill eases toward 90%
 * and never claims to be done early. Put the ref on the fill element.
 */
export function useFakeProgress(busy: boolean, expectedMs = 4000) {
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const f = fill.current;
    if (!f) return;
    if (!busy) {
      f.style.width = '0%';
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      f.style.width = `${(90 * (1 - Math.exp((-(now - t0) / expectedMs) * 2.3))).toFixed(2)}%`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [busy, expectedMs]);
  return fill;
}
