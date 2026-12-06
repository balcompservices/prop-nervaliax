/**
 * Main navigation. On the home page every link scrolls to its section; on the
 * other pages, links with a `page` open that page and the rest go back to the
 * home section.
 */
export const NAV_LINKS = [
  { label: 'Servicios', section: 'servicios', page: '/servicios' },
  { label: 'Proyectos', section: 'proyectos', page: '/proyectos' },
  { label: 'Nosotros', section: 'nosotros', page: '/nosotros' },
  { label: 'Contacto', section: 'contacto' },
] as const satisfies readonly { label: string; section: string; page?: string }[];

export type NavLink = (typeof NAV_LINKS)[number];

/** Formats 0-based indexes as the two-digit counters used in the design ("01"). */
export const pad2 = (value: number) => String(value).padStart(2, '0');
