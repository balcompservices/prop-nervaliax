/* Build-time module (no hot reload): exports helpers next to the render function. */
/* eslint-disable react-refresh/only-export-components */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { StaticRouter } from './components/Link';
import { parseUrl } from './lib/router';
import { matchRoute, routeMeta, STATIC_PATHS } from './lib/routes';
import { PAGE_SOURCES, preloadRoute } from './pages/lazy';

/** Used at build time only (scripts/prerender.mjs): one HTML file per page. */
export async function render(url: string) {
  // Load the page's own chunk first so it renders synchronously (no Suspense fallback in the HTML).
  await preloadRoute(matchRoute(parseUrl(url).pathname).name);
  return renderToString(
    <StrictMode>
      <StaticRouter url={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}

export const meta = (url: string) => routeMeta(matchRoute(parseUrl(url).pathname));

/** Source module of the page's own chunk (null for the home page, which is in the main bundle). */
export const pageSource = (url: string) => PAGE_SOURCES[matchRoute(parseUrl(url).pathname).name] ?? null;

export { STATIC_PATHS };
