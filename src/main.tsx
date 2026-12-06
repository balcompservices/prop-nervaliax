import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/motion.css';
import App from './App';
import { parseUrl, setPagePreparer } from './lib/router';
import { matchRoute } from './lib/routes';
import { preloadRoute } from './pages/lazy';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const preparePage = (pathname: string) => preloadRoute(matchRoute(pathname).name);
setPagePreparer(preparePage);

// Production HTML is prerendered (scripts/prerender.mjs): hydrate it. Dev serves an empty root.
// The current page's code is loaded first (the prerendered HTML preloads it), so hydration never suspends.
const start = () => {
  if (container.hasChildNodes()) hydrateRoot(container, app);
  else createRoot(container).render(app);
};
preparePage(parseUrl(window.location.href).pathname).then(start, start);
