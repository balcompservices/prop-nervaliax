import { findProject, PROJECTS, type Project } from '../data/projects';
import { findService, SERVICES, type Service } from '../data/services';

export const paths = {
  home: '/',
  projects: '/proyectos',
  project: (id: string) => `/proyectos/${id}`,
  services: '/servicios',
  service: (id: string) => `/servicios/${id}`,
  about: '/nosotros',
  contact: '/#contacto',
} as const;

export type Route =
  | { name: 'home' }
  | { name: 'projects' }
  | { name: 'project'; project: Project }
  | { name: 'services' }
  | { name: 'service'; service: Service }
  | { name: 'about' }
  | { name: 'not-found' };

export function matchRoute(pathname: string): Route {
  const [section, id, ...rest] = pathname.split('/').filter(Boolean);
  if (!section) return { name: 'home' };
  if (rest.length) return { name: 'not-found' };
  if (section === 'proyectos') {
    if (!id) return { name: 'projects' };
    const project = findProject(id);
    return project ? { name: 'project', project } : { name: 'not-found' };
  }
  if (section === 'nosotros') return id ? { name: 'not-found' } : { name: 'about' };
  if (section === 'servicios') {
    if (!id) return { name: 'services' };
    const service = findService(id);
    return service ? { name: 'service', service } : { name: 'not-found' };
  }
  return { name: 'not-found' };
}

/** Every page, for prerendering and the sitemap. */
export const STATIC_PATHS: readonly string[] = [
  paths.home,
  paths.projects,
  ...PROJECTS.map((project) => paths.project(project.id)),
  paths.services,
  ...SERVICES.map((service) => paths.service(service.id)),
  paths.about,
];

const BRAND = 'Nervaliax';

export interface RouteMeta {
  title: string;
  description: string;
}

const clip = (text: string, max = 160) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`);

export function routeMeta(route: Route): RouteMeta {
  switch (route.name) {
    case 'home':
      return {
        title: `${BRAND} | Reformas integrales, baños y cocinas`,
        description:
          'Nervaliax Reformas e Instalaciones: reformas integrales, baños, cocinas, electricidad y fontanería. Combinamos rigor, diseño y funcionalidad para crear espacios que se adapten a ti.',
      };
    case 'projects':
      return {
        title: `Proyectos | ${BRAND}`,
        description:
          'Reformas integrales, baños, cocinas y trabajos a medida realizados por Nervaliax. Filtra por categoría o servicio y descubre cada proyecto en detalle.',
      };
    case 'project':
      return {
        title: `${route.project.title} ${route.project.accent} | Proyectos ${BRAND}`,
        description: clip(`${route.project.category}${route.project.location ? ` en ${route.project.location}` : ''}. ${route.project.description}`),
      };
    case 'services':
      return {
        title: `Servicios | ${BRAND}`,
        description:
          'Reformas integrales, baños, cocinas, electricidad y fontanería: todo lo que tu reforma necesita, con un único equipo.',
      };
    case 'service':
      return { title: `${route.service.title} | Servicios ${BRAND}`, description: clip(route.service.summary) };
    case 'about':
      return {
        title: `Nosotros | ${BRAND}`,
        description:
          'Un solo equipo para todas las fases de tu reforma: oficios coordinados, un plan claro y trato directo de principio a fin.',
      };
    case 'not-found':
      return { title: `Página no encontrada | ${BRAND}`, description: 'La página que buscas no existe o ha cambiado de dirección.' };
  }
}
