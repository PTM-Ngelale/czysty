'use client';

import { useLayoutEffect, useRef } from 'react';

/**
 * A highlight that glides between options, across a row or down a stack.
 * Its leading edge moves first and its trailing edge catches up, so it stretches
 * toward the new option, then settles.
 *
 * Put `box` on the list (class "glide") and render
 * `<span ref={pill} className="glide-pill" aria-hidden="true" />` as its first child.
 * The active option is the one with aria-pressed="true" or aria-checked="true".
 * Until the script runs, options draw their own highlight; `data-glide` says it has taken over.
 */
export function useGlidePill<T extends HTMLElement>(activeKey: unknown) {
  const box = useRef<T>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const prev = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const b = box.current;
    const p = pill.current;
    if (!b || !p) return;
    const place = (animate: boolean) => {
      const a = b.querySelector<HTMLElement>('[aria-pressed="true"], [aria-checked="true"]');
      if (!a || a.offsetWidth === 0) {
        p.style.opacity = '0';
        prev.current = null;
        return;
      }
      const x = a.offsetLeft;
      const y = a.offsetTop;
      const fast = '0.22s cubic-bezier(0.3, 0, 0.2, 1)';
      const slow = '0.42s cubic-bezier(0.5, 0, 0.2, 1)';
      const was = prev.current;
      if (animate && was && (was.x !== x || was.y !== y)) {
        const h = x > was.x ? ['right', 'left'] : ['left', 'right'];
        const v = y > was.y ? ['bottom', 'top'] : ['top', 'bottom'];
        p.style.transition = `${h[0]} ${fast}, ${v[0]} ${fast}, ${h[1]} ${slow}, ${v[1]} ${slow}`;
      } else {
        p.style.transition = 'none';
      }
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.right = `${b.clientWidth - x - a.offsetWidth}px`;
      p.style.bottom = `${b.clientHeight - y - a.offsetHeight}px`;
      p.style.opacity = '1';
      prev.current = { x, y };
      b.dataset.glide = '';
    };
    place(true);
    // The observer also fires once straight after observe(): skip that call, or it
    // would replace the glide just started with a jump.
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      place(false);
    });
    ro.observe(b);
    return () => ro.disconnect();
  }, [activeKey]);

  return { box, pill };
}
