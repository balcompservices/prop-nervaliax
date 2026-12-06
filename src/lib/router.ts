import { createContext, useContext, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

/**
 * Minimal client router for a handful of static pages (no dependency).
 *
 * - Every route is also prerendered to its own HTML file (scripts/prerender.mjs),
 *   so links are plain <a href> that work without JavaScript and for crawlers.
 * - With JavaScript, same-origin links are intercepted and the page changes in
 *   place, inside a View Transition where the browser supports it.
 * - Back / forward re-render synchronously in `popstate`, so the browser's own
 *   scroll restoration puts the page back where it was.
 */
export interface Location {
  pathname: string;
  search: string;
  hash: string;
}

const normalize = (pathname: string) => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);

export function parseUrl(url: string, base = 'http://localhost'): Location {
  const parsed = new URL(url, base);
  return { pathname: normalize(decodeURI(parsed.pathname)), search: parsed.search, hash: parsed.hash };
}

const sameLocation = (a: Location, b: Location) => a.pathname === b.pathname && a.search === b.search && a.hash === b.hash;

// ------------------------------------------------------------ client store ---
let current: Location | null = null;
let hydration: Location | null = null;
const listeners = new Set<() => void>();

const readWindow = (): Location => parseUrl(window.location.href);

function getSnapshot() {
  current ??= readWindow();
  return current;
}

/** What the prerendered HTML was rendered with: the path only (the query string is not known at build time). */
function getHydrationSnapshot() {
  hydration ??= { pathname: normalize(decodeURI(window.location.pathname)), search: '', hash: '' };
  return hydration;
}

function setLocation(next: Location) {
  if (current && sameLocation(current, next)) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function onHistoryChange() {
  // Synchronous render: the browser restores the scroll position right after this event.
  // (Pages reached with back / forward have normally been loaded already.)
  const next = readWindow();
  prepare?.(next.pathname).catch(() => undefined);
  flushSync(() => setLocation(next));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener('popstate', onHistoryChange);
    window.addEventListener('hashchange', onHistoryChange);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener('popstate', onHistoryChange);
      window.removeEventListener('hashchange', onHistoryChange);
    }
  };
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function scrollToHash(hash: string, behavior: ScrollBehavior) {
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (target) target.scrollIntoView({ behavior, block: 'start' });
  else window.scrollTo({ top: 0, behavior });
}

/** Moves keyboard and screen reader focus to the new page without scrolling. */
function focusMain() {
  const main = document.getElementById('main');
  main?.focus({ preventScroll: true });
}

// ---------------------------------------------------------- page loading ---
let prepare: ((pathname: string) => Promise<unknown>) | null = null;
let navigation = 0;

/** Registers how to load a page's code before it is shown (see pages/lazy.ts). */
export function setPagePreparer(fn: (pathname: string) => Promise<unknown>) {
  prepare = fn;
}

/** Starts downloading a page's code early (links call it on hover / focus). */
export function prefetch(to: string) {
  if (!prepare) return;
  const url = new URL(to, window.location.href);
  if (url.origin === window.location.origin) prepare(parseUrl(url.href).pathname).catch(() => undefined);
}

interface NavigateOptions {
  /** Replace the current history entry (e.g. filters) instead of adding one. */
  replace?: boolean;
  /** Keep the scroll position (same page, different query string). */
  keepScroll?: boolean;
}

export function navigate(to: string, { replace = false, keepScroll = false }: NavigateOptions = {}) {
  const url = new URL(to, window.location.href);
  const next = parseUrl(url.href);
  const previous = getSnapshot();
  const href = `${url.pathname}${url.search}${url.hash}`;

  // Same page: only scroll (smoothly) to the anchor, or to the top.
  if (next.pathname === previous.pathname && next.search === previous.search) {
    if (next.hash !== previous.hash) window.history[replace ? 'replaceState' : 'pushState'](null, '', href);
    setLocation(next);
    scrollToHash(next.hash, prefersReducedMotion() ? 'auto' : 'smooth');
    return;
  }

  const samePage = next.pathname === previous.pathname;
  const id = ++navigation;

  const update = () => {
    flushSync(() => setLocation(next));
    if (keepScroll) return;
    if (next.hash) scrollToHash(next.hash, 'instant');
    else window.scrollTo({ top: 0, behavior: 'instant' });
    focusMain();
  };

  const go = () => {
    if (id !== navigation) return; // a newer navigation started meanwhile
    window.history[replace ? 'replaceState' : 'pushState'](null, '', href);
    // Page changes cross-fade with the View Transitions API (see styles/motion.css).
    if (!samePage && document.startViewTransition && !prefersReducedMotion()) document.startViewTransition(update);
    else update();
  };

  // The new page's code is loaded first, so the transition never shows an empty page.
  // If it cannot be loaded, fall back to a normal page load.
  if (!prepare) go();
  else prepare(next.pathname).then(go, () => window.location.assign(href));
}

// ------------------------------------------------------------------- React ---
/** Location while prerendering (see components/Link.tsx, StaticRouter). */
export const ServerLocationContext = createContext<Location | null>(null);

export function useLocation(): Location {
  const server = useContext(ServerLocationContext);
  return useSyncExternalStore(subscribe, getSnapshot, () => server ?? getHydrationSnapshot());
}
