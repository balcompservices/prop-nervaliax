import type { NavLink } from '../data/site';
import type { Route } from './routes';

/** Where a navigation link points from the current page (see NAV_LINKS). */
export const navHref = (link: NavLink, route: Route) =>
  route.name === 'home' || !('page' in link) ? `/#${link.section}` : link.page;

/** Link of the page currently open (sub-pages only; the home page tracks the visible section). */
export function pageSection(route: Route): string | null {
  if (route.name === 'projects' || route.name === 'project') return 'proyectos';
  if (route.name === 'services' || route.name === 'service') return 'servicios';
  if (route.name === 'about') return 'nosotros';
  return null;
}
