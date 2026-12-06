import { NAV_LINKS } from '../data/site';
import { SERVICES } from '../data/services';
import { Link } from './Link';
import { navHref } from '../lib/nav';
import { paths, type Route } from '../lib/routes';
import { Picture } from './Picture';
import './Footer.css';

export function Footer({ route }: { route: Route }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <Link
          to={route.name === 'home' ? '/#inicio' : paths.home}
          className="site-footer__logo"
          aria-label="Nervaliax Reformas e Instalaciones, volver al inicio"
        >
          <Picture image="logo" sizes="(min-width: 1024px) 172px, 156px" loading="lazy" decoding="async" />
        </Link>
        <nav aria-label="Pie de página" className="site-footer__nav">
          <ul className="site-footer__links">
            {NAV_LINKS.map((link) => (
              <li key={link.section}>
                <Link to={navHref(link, route)}>{link.label}</Link>
              </li>
            ))}
          </ul>
          <ul className="site-footer__links site-footer__links--services" aria-label="Servicios">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <Link to={paths.service(service.id)}>{service.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        {/* Prerendered at build time: the year may legitimately differ on hydration. */}
        <p className="site-footer__legal" suppressHydrationWarning>
          © {new Date().getFullYear()} Nervaliax Reformas e Instalaciones
        </p>
      </div>
    </footer>
  );
}
