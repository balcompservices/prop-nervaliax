import { useRef, type PointerEvent } from 'react';

interface Options {
  onNext: () => void;
  onPrev: () => void;
  /** Minimum horizontal travel in px. */
  threshold?: number;
}

/**
 * Horizontal swipe for touch/pen only. Vertical scrolling is never blocked:
 * the gesture is ignored unless it is clearly horizontal.
 */
export function useSwipe({ onNext, onPrev, threshold = 48 }: Options) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);

  return {
    onPointerDown: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    },
    onPointerUp: (event: PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== event.pointerId) return;
      const dx = event.clientX - s.x;
      const dy = event.clientY - s.y;
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (dx < 0) onNext();
      else onPrev();
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
