import type { CSSProperties } from 'react';
import { PROJECT_CATEGORIES, PROJECTS, type Project, type ProjectCategory } from '../data/projects';
import { SERVICES, type ServiceId } from '../data/services';
import { pad2 } from '../data/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';
import { Picture } from '../components/Picture';
import { ProjectTile } from '../components/ProjectTile';
import { Reveal } from '../components/Reveal';
import { SplitWords } from '../components/SplitWords';
import { navigate, useLocation } from '../lib/router';
import { paths } from '../lib/routes';
import './pages.css';

const CATEGORY_PARAM = 'categoria';
const SERVICE_PARAM = 'servicio';

/** URL-friendly category ("Diseño a medida" → "diseno-a-medida"). */
const categorySlug = (category: string) =>
  category
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '-');

const matches = (project: Project, category: ProjectCategory | null, service: ServiceId | null) =>
  (!category || project.category === category) && (!service || project.services.includes(service));

export function ProjectsPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const category = PROJECT_CATEGORIES.find((c) => categorySlug(c) === params.get(CATEGORY_PARAM)) ?? null;
  const service = SERVICES.find((s) => s.id === params.get(SERVICE_PARAM))?.id ?? null;
  const list = PROJECTS.filter((project) => matches(project, category, service));
  const filtered = Boolean(category || service);

  /** Filters live in the query string: shareable, and the back button undoes them. */
  const setFilter = (name: string, value: string | null) => {
    const next = new URLSearchParams(search);
    if (value) next.set(name, value);
    else next.delete(name);
    const query = next.toString();
    navigate(`${paths.projects}${query ? `?${query}` : ''}`, { replace: true, keepScroll: true });
  };

  const categoryOptions = [
    { label: 'Todas', value: null, count: PROJECTS.filter((p) => matches(p, null, service)).length },
    ...PROJECT_CATEGORIES.map((c) => ({ label: c, value: c, count: PROJECTS.filter((p) => matches(p, c, service)).length })),
  ];
  const serviceOptions = [
    { label: 'Todos', value: null, count: PROJECTS.filter((p) => matches(p, category, null)).length },
    ...SERVICES.map((s) => ({ label: s.title, value: s.id, count: PROJECTS.filter((p) => matches(p, category, s.id)).length })),
  ];

  return (
    <>
      <header className="page-hero intro">
        <div className="page-hero__media" aria-hidden="true">
          <Picture image="proyecto-salon-diafano-1" sizes="max(100vw, 142vh)" style={{ objectPosition: '55% 50%' }} fetchPriority="high" />
        </div>
        <div className="page-hero__shade" aria-hidden="true" />
        <div className="container page-hero__content">
          <Breadcrumbs className="rise" items={[{ label: 'Inicio', to: paths.home }, { label: 'Proyectos' }]} />
          <p className="label label--section rise" style={{ '--i': 1, '--rule-w': 45 } as CSSProperties}>
            Proyectos
          </p>
          <h1 className="page-title">
            <SplitWords text="Espacios que" start={1} />
            <br />
            <span className="accent">
              <SplitWords text="ya se habitan" start={3} />
            </span>
          </h1>
          <p className="body-text page-hero__lead rise" style={{ '--i': 5 } as CSSProperties}>
            Una selección de reformas integrales, baños, cocinas y trabajos a medida. Filtra por categoría o por servicio y entra en
            cada proyecto para ver todos los detalles.
          </p>
        </div>
      </header>

      <Reveal className="page-section projects-index" threshold={0.05} aria-label="Listado de proyectos">
        <div className="container">
          <div className="filters reveal">
            <FilterGroup
              label="Categoría"
              options={categoryOptions}
              selected={category}
              onSelect={(value) => setFilter(CATEGORY_PARAM, value && categorySlug(value))}
            />
            <FilterGroup label="Servicio" options={serviceOptions} selected={service} onSelect={(value) => setFilter(SERVICE_PARAM, value)} />
            <div className="filters__summary">
              <p aria-live="polite">
                <strong>{pad2(list.length)}</strong> {list.length === 1 ? 'proyecto' : 'proyectos'}
              </p>
              {filtered && (
                <button type="button" className="filters__reset" onClick={() => navigate(paths.projects, { replace: true, keepScroll: true })}>
                  Quitar filtros
                </button>
              )}
            </div>
          </div>

          {list.length > 0 ? (
            // Keyed by the filters: the tiles play their entrance again after each change.
            <ul className="project-grid" key={`${category}-${service}`}>
              {list.map((project, i) => (
                <li key={project.id} style={{ '--i': i } as CSSProperties}>
                  <ProjectTile project={project} number={PROJECTS.indexOf(project) + 1} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="projects-empty">
              <p className="section-title">Sin resultados</p>
              <p className="body-text">No hay proyectos con esta combinación de filtros.</p>
              <button type="button" className="btn-glass glass" onClick={() => navigate(paths.projects, { replace: true, keepScroll: true })}>
                <span>Ver todos los proyectos</span>
              </button>
            </div>
          )}
        </div>
      </Reveal>

      <CtaBand />
    </>
  );
}

interface Option<T> {
  label: string;
  value: T | null;
  count: number;
}

function FilterGroup<T extends string>({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: Option<T>[];
  selected: T | null;
  onSelect: (value: T | null) => void;
}) {
  return (
    <div className="filters__group" role="group" aria-label={`Filtrar por ${label.toLowerCase()}`}>
      <span className="filters__label" aria-hidden="true">
        {label}
      </span>
      <div className="filters__pills">
        {options.map((option) => {
          const active = option.value === selected;
          return (
            <button
              key={option.label}
              type="button"
              className="filter-pill"
              aria-pressed={active}
              disabled={!active && option.count === 0}
              onClick={() => onSelect(option.value)}
            >
              <span>{option.label}</span>
              <span className="filter-pill__count">{option.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
