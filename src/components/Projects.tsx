import type { CSSProperties } from 'react';
import { PROJECTS, type Project } from '../data/projects';
import { pad2 } from '../data/site';
import { useAutoplay, type Direction } from '../hooks/useAutoplay';
import { useCrossfade } from '../hooks/useCrossfade';
import { useInView } from '../hooks/useInView';
import { useReveal } from '../hooks/useReveal';
import { useSwipe } from '../hooks/useSwipe';
import { useTransitionLayers } from '../hooks/useTransitionLayers';
import { coverWidth, DESKTOP_MEDIA, designVw } from '../lib/images';
import { Link } from './Link';
import { paths } from '../lib/routes';
import { ArrowIcon, ChevronArrow, LocationIcon } from './Icons';
import { Picture } from './Picture';
import { Swap } from './Swap';
import './Projects.css';

/** Time each project stays featured (keyboard focus in the section pauses it). */
const PROJECT_DURATION = 4500;
const BG_TRANSITION = 1400;
const N = PROJECTS.length;
/** Card slots visible in the design (Project.2 / .3 / .4). */
const VISIBLE_SLOTS = 3;

/** Position of a project in the card queue that follows the active one (0 = large card). */
const queuePosition = (projectIndex: number, activeIndex: number) => (projectIndex - activeIndex - 1 + N) % N;

/**
 * `sizes` per photograph, from the boxes they are drawn in (object-fit: cover):
 * - background: 1440 × 900 on desktop; a top band below (100vw × 112vw on
 *   phones, 100vw × 68vw on tablets);
 * - card: 370 × 370 desktop slot, 300 × 320 tablet, 220 × 250 phone.
 * Cards therefore pick 480–768 px files, the background the full-width one.
 */
const backgroundSizes = (aspect: number) =>
  `${DESKTOP_MEDIA} ${designVw(coverWidth(1440, 900, aspect))}, (max-width: 767px) ${Math.ceil(coverWidth(100, 112, aspect))}vw, ${Math.ceil(coverWidth(100, 68, aspect))}vw`;
const cardSizes = (aspect: number) =>
  `${DESKTOP_MEDIA} ${designVw(coverWidth(370, 370, aspect))}, (min-width: 768px) ${Math.ceil(coverWidth(300, 320, aspect))}px, ${Math.ceil(coverWidth(220, 250, aspect))}px`;

export function Projects() {
  const [sectionRef, inView] = useInView<HTMLElement>({ threshold: 0.35 });
  // Text entrance replays each time the reader arrives at the section.
  const [revealRef, revealed, seen] = useReveal<HTMLDivElement>(0.25);
  const { index, direction, goTo, next, prev, progressRef, pauseHandlers, running } = useAutoplay({
    count: N,
    duration: PROJECT_DURATION,
    active: inView,
    // Keeps rotating under the mouse (only keyboard focus pauses it).
    pauseOnHover: false,
  });
  const swipe = useSwipe({ onNext: next, onPrev: prev });
  const project = PROJECTS[index];

  // Where the newly featured project's card was, so the background can grow out of it.
  const { previous: previousIndex } = useTransitionLayers(index, BG_TRANSITION);
  const origin = previousIndex === null ? null : queuePosition(index, previousIndex);

  return (
    <section
      id="proyectos"
      ref={sectionRef}
      className={`projects${revealed ? ' is-revealed' : ''}`}
      aria-roledescription="carrusel"
      aria-labelledby="projects-label"
    >
      {/* The next background is only prepared once the section is on screen (not during page load). */}
      <ProjectBackground project={project} origin={origin} upcoming={seen ? PROJECTS[(index + 1) % N] : null} />
      <div className="projects__shade" aria-hidden="true" />

      <div ref={revealRef} className="projects__stage" {...pauseHandlers} {...swipe}>
        <h2 id="projects-label" className="label label--section projects__label reveal" style={{ '--i': 0, '--rule-w': 45 } as CSSProperties}>
          Proyectos
        </h2>

        {/* Live region only while the rotation is stopped, so automatic changes are not announced. */}
        <div className="projects__info" aria-live={running ? 'off' : 'polite'}>
          <div className="reveal" style={{ '--i': 1 } as CSSProperties}>
            <Swap
              as="h3"
              className="projects__title"
              variant="mask"
              item={project}
              direction={direction}
              render={(p) => (
                <>
                  <span className="projects__title-line">{p.title}</span>
                  <span className="projects__title-line projects__title-accent">{p.accent.toLowerCase()}</span>
                </>
              )}
            />
          </div>
          <div className="reveal" style={{ '--i': 2 } as CSSProperties}>
            <Swap className="projects__desc" item={project} sizers={PROJECTS} direction={direction} delay={120} render={(p) => p.description} />
          </div>
        </div>

        <Link
          to={paths.project(project.id)}
          className="btn-glass glass projects__btn reveal"
          style={{ '--i': 3 } as CSSProperties}
          aria-label={`Ver proyecto: ${project.title} ${project.accent}`}
        >
          <span>Ver proyecto</span>
          <ArrowIcon />
        </Link>

        <div className="projects__count reveal" style={{ '--i': 4 } as CSSProperties}>
          <span className="projects__count-text" aria-hidden="true">
            <Swap className="projects__count-number" variant="mask" item={index} direction={direction} render={(i) => pad2(i + 1)} />
            <span className="projects__count-total">/ {pad2(N)}</span>
          </span>
          <span className="projects__count-line" aria-hidden="true">
            <span className="projects__count-progress" ref={progressRef} />
          </span>
          <span className="visually-hidden">
            Proyecto {index + 1} de {N}
          </span>
        </div>

        <div className="projects__nav reveal" style={{ '--i': 5 } as CSSProperties}>
          <button type="button" className="btn-circle" data-dir="prev" style={{ '--size': 40 } as CSSProperties} onClick={prev} aria-label="Proyecto anterior">
            <ChevronArrow direction="prev" />
          </button>
          <button type="button" className="btn-circle" style={{ '--size': 40 } as CSSProperties} onClick={next} aria-label="Proyecto siguiente">
            <ChevronArrow />
          </button>
        </div>

        <ul className="projects__cards reveal" style={{ '--i': 3 } as CSSProperties} aria-label="Más proyectos">
          {PROJECTS.map((p, i) => {
            if (i === index) return null;
            const q = queuePosition(i, index);
            return (
              <li key={p.id} className="project-card-slot" data-q={Math.min(q, VISIBLE_SLOTS)} style={{ '--q': q } as CSSProperties}>
                <ProjectCard project={p} hidden={q >= VISIBLE_SLOTS} onSelect={() => goTo(i, 1)} />
              </li>
            );
          })}
          <GhostCard project={project} origin={origin} direction={direction} />
        </ul>
      </div>
    </section>
  );
}

/**
 * Card in the queue: clicking it features the project in the section; its
 * arrow opens the project page. Two separate controls, since a link cannot
 * live inside a button.
 */
function ProjectCard({ project, hidden, onSelect }: { project: Project; hidden: boolean; onSelect: () => void }) {
  const name = `${project.title} ${project.accent}`;
  return (
    <div className="project-card" aria-hidden={hidden || undefined}>
      <CardContent project={project} />
      <button
        type="button"
        className="project-card__select"
        onClick={onSelect}
        tabIndex={hidden ? -1 : undefined}
        aria-label={`Mostrar ${name}, ${project.category}${project.location ? `, ${project.location}` : ''}`}
      />
      <Link to={paths.project(project.id)} className="btn-circle project-card__btn" tabIndex={hidden ? -1 : undefined} aria-label={`Ver detalles de ${name}`}>
        <ChevronArrow />
      </Link>
    </div>
  );
}

function CardContent({ project }: { project: Project }) {
  return (
    <>
      {/* Decorative inside the button: the button's label already names the project. */}
      <Picture
        image={project.image.slug}
        sizes={cardSizes(project.image.aspect)}
        className="project-card__img"
        style={{ objectPosition: project.image.cardPosition }}
        loading="lazy"
        decoding="async"
      />
      <span className="project-card__glass" aria-hidden="true" />
      <span className="project-card__effect" aria-hidden="true" />
      <span className="project-card__text">
        <span className="project-card__category">{project.category}</span>
        <span className="project-card__title">
          {project.title} {project.accent}
        </span>
        {project.location && (
          <span className="project-card__location">
            <LocationIcon />
            {project.location}
          </span>
        )}
      </span>
    </>
  );
}

/** The newly featured project's card, fading out at its old slot while the background grows from it. */
function GhostCard({ project, origin, direction }: { project: Project; origin: number | null; direction: Direction }) {
  const { previous, version } = useTransitionLayers(project, 700);
  if (!previous || origin === null || origin >= VISIBLE_SLOTS) return null;
  return (
    <li key={`ghost-${version}`} className="project-card-slot is-ghost" data-q={origin} data-dir={direction} aria-hidden="true">
      <span className="project-card">
        <CardContent project={project} />
        <span className="btn-circle project-card__btn" aria-hidden="true">
          <ChevronArrow />
        </span>
      </span>
    </li>
  );
}

function ProjectBackground({ project, origin, upcoming }: { project: Project; origin: number | null; upcoming: Project | null }) {
  // The card slot the project came from is captured when its layer is created.
  const layers = useCrossfade({ id: project.id, project, q: origin !== null && origin < VISIBLE_SLOTS ? origin : null });
  const shown = new Set(layers.map((layer) => layer.item.id));

  return (
    <div className="projects__bg">
      {layers.map(({ key, item, state, imageProps, onAnimationEnd }) => (
        <div
          key={key}
          className={`projects__bg-layer is-${state}${item.q !== null ? ' from-card' : ''}`}
          data-q={item.q ?? undefined}
          onAnimationEnd={onAnimationEnd}
        >
          <Picture
            image={item.project.image.slug}
            sizes={backgroundSizes(item.project.image.aspect)}
            alt={state === 'idle' || state === 'entering' ? item.project.image.alt : ''}
            aria-hidden={state === 'pending' || state === 'leaving' ? true : undefined}
            style={{ objectPosition: item.project.image.backgroundPosition }}
            loading="lazy"
            decoding="async"
            {...imageProps}
          />
        </div>
      ))}
      {/* Next project's background, prepared ahead (lazy: only once the section is near). */}
      {upcoming && !shown.has(upcoming.id) && (
        <div key={`preload-${upcoming.id}`} className="projects__bg-layer is-preload" aria-hidden="true">
          <Picture
            image={upcoming.image.slug}
            sizes={backgroundSizes(upcoming.image.aspect)}
            style={{ objectPosition: upcoming.image.backgroundPosition }}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
    </div>
  );
}
