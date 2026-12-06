import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface Options {
  /** Number of slides. */
  count: number;
  /** Time each slide stays active, in ms. */
  duration: number;
  /** Autoplay only runs while this is true (e.g. the section is in view). */
  active: boolean;
  /** Pause while the mouse is over the carousel (default true). */
  pauseOnHover?: boolean;
}

export type Direction = 1 | -1;

interface Slide {
  index: number;
  direction: Direction;
}

const wrap = (value: number, count: number) => ((value % count) + count) % count;

/**
 * Index + autoplay controller shared by Services and Projects.
 *
 * One requestAnimationFrame loop accumulates elapsed time while the carousel is
 * on screen, not hovered or focused, and the tab is visible. Progress is written
 * straight to a `--progress` custom property on registered elements, so the
 * indicator never re-renders React and always matches the timer. Manual
 * navigation resets the timer. Reduced motion disables autoplay entirely.
 */
export function useAutoplay({ count, duration, active, pauseOnHover = true }: Options) {
  const reducedMotion = usePrefersReducedMotion();
  const [slide, setSlide] = useState<Slide>({ index: 0, direction: 1 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const elapsed = useRef(0);
  const progressNodes = useRef(new Set<HTMLElement>());

  const paint = useCallback((value: number) => {
    const v = value.toFixed(4);
    progressNodes.current.forEach((node) => node.style.setProperty('--progress', v));
  }, []);

  const resetTimer = useCallback(() => {
    elapsed.current = 0;
    paint(0);
  }, [paint]);

  const goTo = useCallback(
    (target: number, direction?: Direction) => {
      const next = wrap(target, count);
      setSlide((s) =>
        next === s.index ? s : { index: next, direction: direction ?? (next > s.index ? 1 : -1) },
      );
      resetTimer();
    },
    [count, resetTimer],
  );

  const step = useCallback(
    (direction: Direction) => {
      setSlide((s) => ({ index: wrap(s.index + direction, count), direction }));
      resetTimer();
    },
    [count, resetTimer],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  useEffect(() => {
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const running = active && !(pauseOnHover && hovered) && !focused && pageVisible && !reducedMotion && count > 1;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Clamp the delta so a throttled frame never skips a whole slide.
      elapsed.current += Math.min(now - last, 100);
      last = now;
      if (elapsed.current >= duration) {
        resetTimer();
        setSlide((s) => ({ index: wrap(s.index + 1, count), direction: 1 }));
      } else {
        paint(elapsed.current / duration);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, duration, count, paint, resetTimer]);

  /** Ref callback for every element that renders `--progress`. */
  const progressRef = useCallback(
    (node: HTMLElement | null) => {
      if (!node) return;
      progressNodes.current.add(node);
      node.style.setProperty('--progress', (elapsed.current / duration).toFixed(4));
      return () => {
        progressNodes.current.delete(node);
      };
    },
    [duration],
  );

  /** Spread on the interactive area: pauses autoplay on mouse hover and keyboard focus. */
  const pauseHandlers = {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(true);
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(false);
    },
    onFocus: (event: FocusEvent) => {
      if ((event.target as HTMLElement).matches(':focus-visible')) setFocused(true);
    },
    onBlur: (event: FocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
    },
  };

  return {
    index: slide.index,
    direction: slide.direction,
    goTo,
    next,
    prev,
    progressRef,
    pauseHandlers,
    running,
  };
}
