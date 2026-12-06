import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowIcon } from './Icons';
import { NAV_LINKS } from '../data/site';
import { Link } from './Link';
import { navHref, pageSection } from '../lib/nav';
import { paths, type Route } from '../lib/routes';
import { Picture } from './Picture';
import './Header.css';

// useLayoutEffect warns during prerendering; the indicator is measured on the client only.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

const SECTION_IDS = NAV_LINKS.map((link) => link.section);

/** Highlights the nav link of the home section currently occupying the viewport. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const nodes = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target.id) : visible.delete(entry.target.id)));
        // Last section in page order that crosses the middle band ("nosotros" sits inside "contacto").
        setActive(SECTION_IDS.filter((id) => visible.has(id)).at(-1) ?? null);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? active : null;
}

/** Pill that slides under the active link (desktop nav): position written straight to CSS variables. */
function useIndicator(list: HTMLUListElement | null, activeKey: string | null) {
  useIsomorphicLayoutEffect(() => {
    if (!list) return;
    const measure = () => {
      const link = activeKey ? list.querySelector<HTMLElement>(`[data-key="${activeKey}"]`) : null;
      list.classList.toggle('has-indicator', Boolean(link));
      if (!link) return;
      list.style.setProperty('--ind-x', `${link.offsetLeft}px`);
      list.style.setProperty('--ind-w', `${link.offsetWidth}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => observer.disconnect();
  }, [list, activeKey]);
}

export function Header({ route }: { route: Route }) {
  const scrolled = useScrolled();
  const onHome = route.name === 'home';
  const activeSection = useActiveSection(onHome);
  const active = onHome ? activeSection : pageSection(route);
  const [menuOpen, setMenuOpen] = useState(false);
  const [list, setList] = useState<HTMLUListElement | null>(null);
  useIndicator(list, active);

  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Open menu = modal: the page behind is inert (not focusable / not read), focus moves
  // into the menu, Escape closes it and focus returns to the toggle.
  useEffect(() => {
    if (!menuOpen) return;
    const behind = [document.getElementById('main'), document.querySelector<HTMLElement>('.site-footer')].filter(
      (node): node is HTMLElement => node !== null,
    );
    behind.forEach((node) => node.setAttribute('inert', ''));
    menuRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('menu-open');
    return () => {
      behind.forEach((node) => node.removeAttribute('inert'));
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
    };
  }, [menuOpen]);

  // Growing into the desktop layout (rotation, resize) closes the menu.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px) and (min-height: 560px)');
    const close = () => desktop.matches && setMenuOpen(false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const current = (section: string) => (active === section ? (onHome ? 'true' : 'page') : undefined);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}${onHome ? '' : ' is-page'}`}>
      <div className="site-header__inner">
        <Link to={onHome ? '/#inicio' : paths.home} className="site-header__logo" aria-label="Nervaliax Reformas e Instalaciones, inicio" onClick={closeMenu}>
          <Picture image="logo" sizes="(min-width: 1024px) 216px, 150px" />
        </Link>

        <nav className="site-nav" aria-label="Principal">
          <ul ref={setList}>
            {NAV_LINKS.map((link) => (
              <li key={link.section}>
                <Link
                  to={navHref(link, route)}
                  data-key={link.section}
                  className={active === link.section ? 'is-active' : undefined}
                  aria-current={current(link.section)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link to={paths.contact} className="site-header__cta">
          <span>Solicitar presupuesto</span>
          <span className="site-header__cta-icon" aria-hidden="true">
            <ArrowIcon />
          </span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle btn-circle"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-toggle__lines" aria-hidden="true" />
        </button>
      </div>

      <div
        id="mobile-menu"
        ref={menuRef}
        className="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        inert={!menuOpen}
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Menú móvil">
          <ul>
            {NAV_LINKS.map((link, i) => (
              <li key={link.section} style={{ '--i': i } as CSSProperties}>
                <Link to={navHref(link, route)} onClick={closeMenu} aria-current={current(link.section)}>
                  <span className="mobile-menu__index">0{i + 1}</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link to={paths.contact} className="btn-primary mobile-menu__cta" onClick={closeMenu}>
          Solicitar presupuesto
          <ArrowIcon />
        </Link>
      </div>
    </header>
  );
}
