import { createElement, use, type ComponentType } from 'react';

/**
 * A page component whose code is downloaded on demand (its own JS/CSS chunk).
 *
 * Unlike React.lazy, it can be loaded ahead of time with `preload()` and then
 * renders synchronously: the prerender, the hydration of a prerendered page
 * and client navigations all preload first, so the page never suspends and
 * never shows an empty frame. If it has not been preloaded it suspends.
 */
export function lazyPage<P extends object>(load: () => Promise<ComponentType<P>>) {
  let loaded: ComponentType<P> | null = null;
  let pending: Promise<ComponentType<P>> | null = null;

  const preload = () =>
    (pending ??= load().then(
      (component) => (loaded = component),
      (error: unknown) => {
        pending = null; // allow a retry (e.g. after a network error)
        throw error;
      },
    ));

  function LazyPage(props: P) {
    const Component = loaded ?? use(preload());
    return createElement(Component, props);
  }

  return Object.assign(LazyPage, { preload });
}
