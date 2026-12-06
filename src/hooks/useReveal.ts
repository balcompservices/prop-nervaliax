import { useEffect, useRef, useState } from 'react';

/**
 * Drives the `.is-revealed` text entrances of a section.
 *
 * The entrance plays every time the reader arrives at the section: it is
 * revealed once `threshold` of it is visible (or it fills most of the
 * viewport) and only reset after it has left the viewport completely, so
 * content never disappears while any of it is on screen. `seen` stays true
 * after the first time (used to start preloading images).
 */
export function useReveal<T extends Element>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [state, setState] = useState({ revealed: false, seen: false });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const fillsViewport = entry.intersectionRect.height >= window.innerHeight * 0.6;
        if (entry.isIntersecting && (entry.intersectionRatio >= threshold || fillsViewport)) {
          setState((s) => (s.revealed ? s : { revealed: true, seen: true }));
        } else if (!entry.isIntersecting) {
          setState((s) => (s.revealed ? { ...s, revealed: false } : s));
        }
      },
      { threshold: [0, 0.1, threshold, 0.6] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, state.revealed, state.seen] as const;
}
