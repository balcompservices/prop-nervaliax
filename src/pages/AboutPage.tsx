import type { CSSProperties } from 'react';
import { ABOUT } from '../data/about';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { pad2 } from '../data/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';
import { ArrowIcon } from '../components/Icons';
import { Link } from '../components/Link';
import { Picture } from '../components/Picture';
import { ProcessSteps } from '../components/ProcessSteps';
import { ProjectTile } from '../components/ProjectTile';
import { Reveal } from '../components/Reveal';
import { SplitWords } from '../components/SplitWords';
import { paths } from '../lib/routes';
import './pages.css';

/** Projects shown at the end of the page: one of each kind (kitchen, bathroom, whole home). */
const FEATURED = ['cocina-moderna', 'bano-minimalista', 'salon-diafano'];

export function AboutPage() {
  const featured = PROJECTS.filter((project) => FEATURED.includes(project.id));

  return (
    <>
      <header className="page-hero intro">
        <div className="page-hero__media" aria-hidden="true">
          <Picture image="nosotros" sizes="max(100vw, 142vh)" style={{ objectPosition: '30% 50%' }} fetchPriority="high" />
        </div>
        <div className="page-hero__shade" aria-hidden="true" />
        <div className="container page-hero__content">
          <Breadcrumbs className="rise" items={[{ label: 'Inicio', to: paths.home }, { label: 'Nosotros' }]} />
          <p className="label label--section rise" style={{ '--i': 1, '--rule-w': 45 } as CSSProperties}>
            Nosotros
          </p>
          <h1 className="page-title">
            <SplitWords text="Construimos espacios" start={1} />
            <br />
            <span className="accent">
              <SplitWords text="para vivirlos" start={3} />
            </span>
          </h1>
          <p className="body-text page-hero__lead rise" style={{ '--i': 5 } as CSSProperties}>
            {ABOUT.lead}
          </p>
        </div>
      </header>

      <Reveal className="page-section container service-intro" aria-labelledby="about-story">
        <div className="service-intro__head">
          <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
            Quiénes somos
          </p>
          <h2 id="about-story" className="section-title word-reveal">
            <SplitWords text="Un equipo," start={1} />
            <br />
            <span className="accent">
              <SplitWords text="todos los oficios" start={3} />
            </span>
          </h2>
        </div>
        <div className="service-intro__text">
          {ABOUT.story.map((paragraph, i) => (
            <p key={i} className={`reveal ${i === 0 ? 'detail-body__lead' : 'body-text'}`} style={{ '--i': i + 2 } as CSSProperties}>
              {paragraph}
            </p>
          ))}
        </div>
      </Reveal>

      <Reveal className="page-section page-section--tight container" aria-labelledby="about-values" threshold={0.1}>
        <div className="section-head">
          <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
            Lo que nos define
          </p>
          <h2 id="about-values" className="visually-hidden">
            Lo que nos define
          </h2>
        </div>
        <ul className="includes__grid about-values">
          {ABOUT.values.map((value, i) => (
            <li key={value.title} className="include-card glass reveal" style={{ '--i': i } as CSSProperties}>
              <span className="include-card__index" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <h3 className="include-card__title">{value.title}</h3>
              <p className="include-card__text">{value.text}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      {/* Statement band on one of Nervaliax's photographs (same shade as the hero and Projects). */}
      <Reveal className="about-statement" aria-label="Nuestra forma de trabajar" threshold={0.3}>
        <div className="about-statement__media" aria-hidden="true">
          <Picture image="proyecto-salon-diafano-2" sizes="max(100vw, 106vh)" loading="lazy" decoding="async" />
        </div>
        <div className="about-statement__shade" aria-hidden="true" />
        <div className="container about-statement__content">
          <p className="about-statement__eyebrow reveal">
            Diseño <span aria-hidden="true">·</span> Precisión <span aria-hidden="true">·</span> Calidad
          </p>
          <p className="about-statement__text word-reveal">
            <SplitWords text="Precisión para" start={1} />
            <br />
            <span className="accent">
              <SplitWords text="habitar" start={3} />
            </span>
          </p>
          <p className="body-text about-statement__note reveal" style={{ '--i': 4 } as CSSProperties}>
            {ABOUT.statement}
          </p>
        </div>
      </Reveal>

      <Reveal as="nav" className="page-section page-section--tight container service-switch" aria-label="Nuestros servicios" threshold={0.2}>
        <div className="section-head section-head--row">
          <div>
            <p className="label label--section reveal" style={{ '--rule-w': 25 } as CSSProperties}>
              Lo que hacemos
            </p>
            <p className="section-title word-reveal">
              <SplitWords text="Cinco servicios," start={1} />{' '}
              <span className="accent">
                <SplitWords text="un mismo equipo" start={3} />
              </span>
            </p>
          </div>
          <Link to={paths.services} className="btn-glass glass reveal" style={{ '--i': 2 } as CSSProperties}>
            <span>Ver servicios</span>
            <ArrowIcon />
          </Link>
        </div>
        <ul className="service-switch__list">
          {SERVICES.map((service, i) => (
            <li key={service.id} className="reveal" style={{ '--i': i + 1 } as CSSProperties}>
              <Link to={paths.service(service.id)} className="service-switch__link">
                <span className="service-switch__number">{pad2(i + 1)}</span>
                <span className="service-switch__title">{service.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      <ProcessSteps />

      <Reveal className="page-section container related" aria-labelledby="about-projects" threshold={0.1}>
        <div className="section-head section-head--row">
          <div>
            <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
              Proyectos
            </p>
            <h2 id="about-projects" className="section-title word-reveal">
              <SplitWords text="Nuestro trabajo," start={1} />{' '}
              <span className="accent">
                <SplitWords text="en casas reales" start={3} />
              </span>
            </h2>
          </div>
          <Link to={paths.projects} className="btn-glass glass reveal" style={{ '--i': 2 } as CSSProperties}>
            <span>Ver todos</span>
            <ArrowIcon />
          </Link>
        </div>
        <ul className="project-grid project-grid--static">
          {featured.map((project, i) => (
            <li key={project.id} className="reveal" style={{ '--i': i + 2 } as CSSProperties}>
              <ProjectTile project={project} number={PROJECTS.indexOf(project) + 1} />
            </li>
          ))}
        </ul>
      </Reveal>

      <CtaBand />
    </>
  );
}
