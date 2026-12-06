import { useEffect, useRef, useState } from 'react';

/**
 * Keeps the outgoing value mounted for `duration` ms after a change so it can
 * animate out while the incoming one animates in. Returns the current value,
 * the previous one (or null when idle) and a counter that changes on every
 * transition (useful as a React key to restart CSS animations).
 */
export function useTransitionLayers<T>(value: T, duration: number) {
  const [state, setState] = useState<{ current: T; previous: T | null; version: number }>({
    current: value,
    previous: null,
    version: 0,
  });
  const timer = useRef<number | undefined>(undefined);

  if (state.current !== value) {
    setState({ current: value, previous: state.current, version: state.version + 1 });
  }

  useEffect(() => {
    if (state.previous === null) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState((s) => ({ ...s, previous: null }));
    }, duration);
    return () => window.clearTimeout(timer.current);
  }, [state.version, state.previous, duration]);

  return state;
}
