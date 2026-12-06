import type { CSSProperties } from 'react';
import { PROJECTS, type Project } from '../data/projects';
import { PROJECT_DETAILS } from '../data/projectDetails';
import { findService } from '../data/services';
import { pad2 } from '../data/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';
import { ArrowIcon, ChevronArrow, LocationIcon } from '../components/Icons';
import { Picture } from '../components/Picture';
import { Reveal } from '../components/Reveal';
import { SplitWords } from '../components/SplitWords';
import { Link } from '../components/Link';
import { paths } from '../lib/routes';
import './pages.css';

/** Full-bleed header photo: covers the viewport (≈ 88svh tall) in any orientation. */
const heroSizes = (aspect: number) => `max(100vw, ${Math.ceil(aspect * 88)}vh)`;

export function ProjectPage({ project }: { project: Project }) {
  const index = PROJECTS.indexOf(project);
  const previous = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const services = project.services.map(findService).filter((s) => s !== undefined);
  const detail = PROJECT_DETAILS[project.id];
  const images = [project.image, ...(detail.gallery ?? [])];
  const name = `${project.title} ${project.accent}`;

  return (
    <article className="project-page">
      <header className="detail-hero intro">
        <div className="detail-hero__media" aria-hidden="true">
          <Picture
            image={project.image.slug}
            sizes={heroSizes(project.image.aspect)}
            style={{ objectPosition: project.image.backgroundPosition }}
            fetchPriority="high"
          />
        </div>
        <div className="detail-hero__shade" aria-hidden="true" />
        <div className="container detail-hero__content">
          <Breadcrumbs
            className="rise"
            items={[{ label: 'Inicio', to: paths.home }, { label: 'Proyectos', to: paths.projects }, { label: name }]}
          />
          <p className="label label--section rise" style={{ '--i': 1, '--rule-w': 45 } as CSSProperties}>
            {project.category}
          </p>
          <h1 className="detail-hero__title">
            <span className="detail-hero__line">
              <SplitWords text={project.title} start={1} />
            </span>
            <span className="detail-hero__line accent-warm">
              <SplitWords text={project.accent} start={2} />
            </span>
          </h1>
          {project.location && (
            <p className="detail-hero__location rise" style={{ '--i': 4 } as CSSProperties}>
              <LocationIcon />
              {project.location}
            </p>
          )}
          <p className="body-text detail-hero__lead rise" style={{ '--i': 5 } as CSSProperties}>
            {project.description}
          </p>
        </div>
        <p className="detail-hero__count rise" style={{ '--i': 6 } as CSSProperties} aria-label={`Proyecto ${index + 1} de ${PROJECTS.length}`}>
          <span>{pad2(index + 1)}</span> / {pad2(PROJECTS.length)}
        </p>
      </header>

      <Reveal className="container detail-facts" as="div" threshold={0.3}>
        <dl className="facts glass reveal">
          <div className="facts__item">
            <dt>Categoría</dt>
            <dd>{project.category}</dd>
          </div>
          {project.location && (
            <div className="facts__item">
              <dt>Ubicación</dt>
              <dd>{project.location}</dd>
            </div>
          )}
          <div className="facts__item facts__item--wide">
            <dt>Servicios</dt>
            <dd>
              <ul className="facts__tags">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link to={paths.service(service.id)} className="tag-link">
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </Reveal>

      <Reveal className="page-section container detail-body" aria-labelledby="project-story">
        <div className="detail-body__story">
          <h2 id="project-story" className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
            El proyecto
          </h2>
          <p className="detail-body__lead reveal" style={{ '--i': 1 } as CSSProperties}>
            {detail.intro[0]}
          </p>
          {detail.intro.slice(1).map((paragraph, i) => (
            <p key={i} className="body-text reveal" style={{ '--i': 2 + i } as CSSProperties}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="detail-body__lists">
          <div className="detail-list reveal" style={{ '--i': 2 } as CSSProperties}>
            <h3 className="detail-list__title">Trabajos realizados</h3>
            <ol className="numbered-list">
              {detail.scope.map((item, i) => (
                <li key={item}>
                  <span className="numbered-list__index" aria-hidden="true">
                    {pad2(i + 1)}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
          <div className="detail-list reveal" style={{ '--i': 3 } as CSSProperties}>
            <h3 className="detail-list__title">Materiales y acabados</h3>
            <ul className="dot-list">
              {detail.finishes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <Reveal className="container detail-gallery" as="div" threshold={0.15}>
        <ul className={`gallery gallery--${images.length > 1 ? 'pair' : 'single'}`} aria-label={`Fotografías de ${name}`}>
          {images.map((image, i) => (
            <li key={image.slug} className="gallery__item reveal" style={{ '--i': i, '--aspect': image.aspect } as CSSProperties}>
              <figure>
                <Picture
                  image={image.slug}
                  sizes={images.length > 1 ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 92vw, 100vw'}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal as="nav" className="page-section container pager" aria-label="Más proyectos">
        <PagerLink project={previous} direction="prev" />
        <Link to={paths.projects} className="pager__all reveal" style={{ '--i': 1 } as CSSProperties}>
          <span className="pager__grid" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          Todos los proyectos
        </Link>
        <PagerLink project={next} direction="next" />
      </Reveal>

      <CtaBand title={['¿Te imaginas', 'algo parecido?']} />
    </article>
  );
}

function PagerLink({ project, direction }: { project: Project; direction: 'prev' | 'next' }) {
  return (
    <Link to={paths.project(project.id)} className={`pager__link pager__link--${direction} reveal`} style={{ '--i': direction === 'prev' ? 0 : 2 } as CSSProperties}>
      <span className="pager__thumb" aria-hidden="true">
        <Picture
          image={project.image.slug}
          sizes="240px"
          style={{ objectPosition: project.image.cardPosition }}
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="pager__text">
        <span className="pager__kicker">
          {direction === 'prev' ? <ChevronArrow direction="prev" /> : null}
          {direction === 'prev' ? 'Proyecto anterior' : 'Siguiente proyecto'}
          {direction === 'next' ? <ArrowIcon /> : null}
        </span>
        <span className="pager__title">
          {project.title} {project.accent}
        </span>
        <span className="pager__meta">{project.category}</span>
      </span>
    </Link>
  );
}
