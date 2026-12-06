import type { CSSProperties } from 'react';
import { PROJECTS } from '../data/projects';
import { SERVICES, type Service } from '../data/services';
import { SERVICE_DETAILS } from '../data/serviceDetails';
import { pad2 } from '../data/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';
import { ArrowIcon } from '../components/Icons';
import { Picture } from '../components/Picture';
import { ProcessSteps } from '../components/ProcessSteps';
import { ProjectTile } from '../components/ProjectTile';
import { Reveal } from '../components/Reveal';
import { SplitWords } from '../components/SplitWords';
import { coverWidth, DESKTOP_MEDIA, designVw } from '../lib/images';
import { Link } from '../components/Link';
import { paths } from '../lib/routes';
import './pages.css';

/** Same picture box as the home Services section on desktop (964 × 900, 16:9 photos); full bleed below. */
const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

const HERO_SIZES = `${DESKTOP_MEDIA} ${designVw(coverWidth(964, 900, 16 / 9))}, (orientation: portrait) 120vw, 100vw`;

export function ServicePage({ service }: { service: Service }) {
  const index = SERVICES.indexOf(service);
  const related = PROJECTS.filter((project) => project.services.includes(service.id));
  const detail = SERVICE_DETAILS[service.id];
  const [line1, line2] = detail.headline;

  return (
    <article className="service-page">
      <header className="service-hero intro">
        <div className="service-hero__glow" aria-hidden="true" />
        <div className="service-hero__picture" aria-hidden="true">
          <div className="service-hero__picture-mask">
            <Picture image={service.image.slug} sizes={HERO_SIZES} style={{ objectPosition: service.image.position }} fetchPriority="high" />
          </div>
        </div>

        <div className="container service-hero__content">
          <Breadcrumbs
            className="rise"
            items={[{ label: 'Inicio', to: paths.home }, { label: 'Servicios', to: paths.services }, { label: service.title }]}
          />
          <p className="service-hero__number rise" style={{ '--i': 1 } as CSSProperties} aria-hidden="true">
            {pad2(index + 1)}
          </p>
          <h1 className="service-hero__title">
            <SplitWords text={service.title} start={2} />
          </h1>
          <p className="body-text service-hero__lead rise" style={{ '--i': 4 } as CSSProperties}>
            {service.description}
          </p>
          <div className="service-hero__actions rise" style={{ '--i': 5 } as CSSProperties}>
            <Link to={paths.contact} className="btn-primary">
              Solicitar presupuesto
              <ArrowIcon />
            </Link>
            {related.length > 0 && (
              <Link to={`${paths.projects}?servicio=${service.id}`} className="btn-glass glass">
                <span>Ver proyectos</span>
                <ArrowIcon />
              </Link>
            )}
          </div>
        </div>
      </header>

      <Reveal className="page-section container service-intro" aria-labelledby="service-intro-title">
        <div className="service-intro__head">
          <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
            El servicio
          </p>
          <h2 id="service-intro-title" className="section-title word-reveal">
            <SplitWords text={line1} start={1} />
            <br />
            <span className="accent">
              <SplitWords text={line2} start={1 + wordCount(line1)} />
            </span>
          </h2>
        </div>
        <div className="service-intro__text">
          {detail.intro.map((paragraph, i) => (
            <p key={i} className={`reveal ${i === 0 ? 'detail-body__lead' : 'body-text'}`} style={{ '--i': i + 2 } as CSSProperties}>
              {paragraph}
            </p>
          ))}
        </div>
      </Reveal>

      <Reveal className="page-section page-section--tight container includes" aria-labelledby="includes-title" threshold={0.1}>
        <div className="section-head section-head--row">
          <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
            Qué incluye
          </p>
          <h2 id="includes-title" className="visually-hidden">
            Qué incluye el servicio de {service.title.toLowerCase()}
          </h2>
        </div>
        <ul className="includes__grid">
          {detail.includes.map((item, i) => (
            <li key={item.title} className="include-card glass reveal" style={{ '--i': i } as CSSProperties}>
              <span className="include-card__index" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <h3 className="include-card__title">{item.title}</h3>
              <p className="include-card__text">{item.text}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      <ProcessSteps />

      {related.length > 0 && (
        <Reveal className="page-section container related" aria-labelledby="related-title" threshold={0.1}>
          <div className="section-head section-head--row">
            <div>
              <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
                Proyectos
              </p>
              <h2 id="related-title" className="section-title word-reveal">
                <SplitWords text="Trabajos de" start={1} />{' '}
                <span className="accent">
                  <SplitWords text={service.title.toLowerCase()} start={3} />
                </span>
              </h2>
            </div>
            <Link to={`${paths.projects}?servicio=${service.id}`} className="btn-glass glass reveal" style={{ '--i': 2 } as CSSProperties}>
              <span>Ver todos</span>
              <ArrowIcon />
            </Link>
          </div>
          <ul className="project-grid project-grid--static">
            {related.slice(0, 3).map((project, i) => (
              <li key={project.id} className="reveal" style={{ '--i': i + 2 } as CSSProperties}>
                <ProjectTile project={project} number={PROJECTS.indexOf(project) + 1} />
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      <Reveal as="nav" className="page-section page-section--tight container service-switch" aria-label="Otros servicios" threshold={0.2}>
        <p className="label label--section reveal" style={{ '--rule-w': 25 } as CSSProperties}>
          Otros servicios
        </p>
        <ul className="service-switch__list">
          {SERVICES.map((item, i) => (
            <li key={item.id} className="reveal" style={{ '--i': i + 1 } as CSSProperties}>
              <Link
                to={paths.service(item.id)}
                className={`service-switch__link${item.id === service.id ? ' is-current' : ''}`}
                aria-current={item.id === service.id ? 'page' : undefined}
              >
                <span className="service-switch__number">{pad2(i + 1)}</span>
                <span className="service-switch__title">{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      <CtaBand />
    </article>
  );
}
