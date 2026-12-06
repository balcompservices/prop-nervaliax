import { lazyPage } from '../lib/lazyPage';
import type { Route } from '../lib/routes';

/** Every page except the home page ships as its own chunk. */
export const ProjectsPage = lazyPage(() => import('./ProjectsPage').then((m) => m.ProjectsPage));
export const ProjectPage = lazyPage(() => import('./ProjectPage').then((m) => m.ProjectPage));
export const ServicesPage = lazyPage(() => import('./ServicesPage').then((m) => m.ServicesPage));
export const ServicePage = lazyPage(() => import('./ServicePage').then((m) => m.ServicePage));
export const AboutPage = lazyPage(() => import('./AboutPage').then((m) => m.AboutPage));
export const NotFoundPage = lazyPage(() => import('./NotFoundPage').then((m) => m.NotFoundPage));

const PAGES: Partial<Record<Route['name'], { preload: () => Promise<unknown> }>> = {
  projects: ProjectsPage,
  project: ProjectPage,
  services: ServicesPage,
  service: ServicePage,
  about: AboutPage,
  'not-found': NotFoundPage,
};

/** Downloads the code of a route's page (resolves at once for the home page or when already loaded). */
export const preloadRoute = (name: Route['name']) => PAGES[name]?.preload() ?? Promise.resolve();

/** Source module of each lazy page, to find its files in the build manifest (scripts/prerender.mjs). */
export const PAGE_SOURCES: Partial<Record<Route['name'], string>> = {
  projects: 'src/pages/ProjectsPage.tsx',
  project: 'src/pages/ProjectPage.tsx',
  services: 'src/pages/ServicesPage.tsx',
  service: 'src/pages/ServicePage.tsx',
  about: 'src/pages/AboutPage.tsx',
  'not-found': 'src/pages/NotFoundPage.tsx',
};
