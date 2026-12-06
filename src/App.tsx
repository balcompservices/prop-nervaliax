import { Suspense, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { useLocation } from './lib/router';
import { matchRoute, routeMeta, type Route } from './lib/routes';
import { HomePage } from './pages/HomePage';
import { AboutPage, NotFoundPage, ProjectPage, ProjectsPage, ServicePage, ServicesPage } from './pages/lazy';

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'projects':
      return <ProjectsPage />;
    case 'project':
      return <ProjectPage project={route.project} />;
    case 'services':
      return <ServicesPage />;
    case 'service':
      return <ServicePage service={route.service} />;
    case 'about':
      return <AboutPage />;
    case 'not-found':
      return <NotFoundPage />;
  }
}

/** Keeps the title and description in sync when the page changes without a reload. */
function useDocumentMeta(route: Route) {
  const { title, description } = routeMeta(route);
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}

export default function App() {
  const { pathname } = useLocation();
  const route = matchRoute(pathname);
  useDocumentMeta(route);

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <Header route={route} />
      {/* Keyed by page: every page starts fresh (state, entrance animations). */}
      <main id="main" key={pathname} tabIndex={-1} className={`page page--${route.name}`}>
        {/* Pages are preloaded before they render (see pages/lazy.ts), so this fallback is only a safety net. */}
        <Suspense fallback={null}>
          <Page route={route} />
        </Suspense>
      </main>
      <Footer route={route} />
    </div>
  );
}
