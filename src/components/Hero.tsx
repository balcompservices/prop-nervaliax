import { useState, type CSSProperties } from 'react';
import { FEATURED_PROJECTS, findProject, type FeaturedProject } from '../data/projects';
import { DESKTOP_MEDIA } from '../lib/images';
import { Link } from './Link';
import { paths } from '../lib/routes';
import { ArrowIcon, ChevronArrow } from './Icons';
import { Picture } from './Picture';
import { useTransitionLayers } from '../hooks/useTransitionLayers';
import './Hero.css';

const VISIBLE = 3;

/**
 * Hero background = LCP image: eager, high fetch priority, in the prerendered
 * HTML. Portrait phones get a crop around the kitchen island (same pixels,
 * about half the bytes); everything else gets the full frame.
 * Desktop: full-bleed, width-constrained (1591×989 ≈ the 1440×900 frame).
 * Tablet / landscape phones: height-constrained → ~1.61 × viewport height.
 */
const HERO_SIZES = `${DESKTOP_MEDIA} 100vw, 161vh`;
const HERO_ART = [{ media: '(max-width: 767px) and (orientation: portrait)', image: 'hero-movil' as const, sizes: '81vh' }];

/** Featured cards: 400 × 150 (≈28vw) on desktop and tablet, min(78%, 320px) on phones. */
const CARD_SIZES = '(min-width: 768px) 28vw, 78vw';

export function Hero() {
  const [offset, setOffset] = useState(0);
  const total = FEATURED_PROJECTS.length;
  const shift = (step: number) => setOffset((o) => (o + step + total) % total);
  const visible = Array.from({ length: Math.min(VISIBLE, total) }, (_, slot) => FEATURED_PROJECTS[(offset + slot) % total]);

  return (
    // The hero entrance is pure CSS (Hero.css): it starts with the prerendered HTML, without waiting for JS.
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <Picture
          image="hero"
          art={HERO_ART}
          sizes={HERO_SIZES}
          alt="Cocina con isla de piedra oscura iluminada, taburetes tapizados, lámparas colgantes y muebles de madera y gris antracita"
          fetchPriority="high"
          loading="eager"
        />
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="hero__content">
        <p className="hero__eyebrow reveal" style={{ '--i': 0 } as CSSProperties}>
          <span>
            Diseño <span aria-hidden="true">·</span> Precisión <span aria-hidden="true">·</span> Calidad
          </span>
          <span className="hero__rule reveal-rule" style={{ '--i': 2 } as CSSProperties} aria-hidden="true" />
        </p>

        <h1 id="hero-title" className="hero__title">
          <span className="reveal-line" style={{ '--i': 1 } as CSSProperties}>
            <span>Precisión para</span>
          </span>
          <span className="reveal-line" style={{ '--i': 2 } as CSSProperties}>
            <span className="accent">Habitar</span>
          </span>
        </h1>

        <p className="hero__lead reveal" style={{ '--i': 4 } as CSSProperties}>
          En Nervaliax combinamos rigor, diseño y funcionalidad para crear espacios que se adapten a ti
        </p>

        <Link to={paths.projects} className="btn-primary hero__cta reveal" style={{ '--i': 5 } as CSSProperties}>
          Descubrir proyectos
          <ArrowIcon />
        </Link>
      </div>

      <div className="hero__featured" aria-roledescription="carrusel" aria-label="Proyectos destacados">
        <div className="hero__featured-head">
          <p className="label reveal" style={{ '--i': 6, '--rule-w': 35 } as CSSProperties}>
            Proyectos destacados
          </p>
          {total > 1 && (
            <div className="hero__featured-controls reveal" style={{ '--i': 7 } as CSSProperties}>
              <span className="hero__featured-rule" aria-hidden="true" />
              <span className="hero__featured-count" aria-live="polite">
                {offset + 1}/{total}
              </span>
              <button
                type="button"
                className="btn-circle"
                data-dir="prev"
                style={{ '--size': 25 } as CSSProperties}
                onClick={() => shift(-1)}
                aria-label="Proyecto destacado anterior"
              >
                <ChevronArrow direction="prev" />
              </button>
              <button
                type="button"
                className="btn-circle"
                style={{ '--size': 25 } as CSSProperties}
                onClick={() => shift(1)}
                aria-label="Proyecto destacado siguiente"
              >
                <ChevronArrow />
              </button>
            </div>
          )}
        </div>

        <ul className="hero__cards">
          {/* Keyed by slot on purpose: each slot stays in place and crossfades its content. */}
          {visible.map((project, slot) => (
            <li key={slot} className="reveal" style={{ '--i': 7 + slot } as CSSProperties}>
              <FeaturedCard featured={project} slot={slot} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FeaturedCard({ featured, slot }: { featured: FeaturedProject; slot: number }) {
  // Each slot crossfades to its next project with a small left-to-right stagger.
  const { current, previous, version } = useTransitionLayers(featured, 900 + slot * 90);
  const project = findProject(current.projectId);
  const title = project ? `${project.title} ${project.accent}` : '';

  return (
    <Link to={paths.project(current.projectId)} className="hero-card" style={{ '--slot': slot } as CSSProperties}>
      <span className="hero-card__media" aria-hidden="true">
        {previous && (
          <Picture
            key={`prev-${previous.projectId}-${version}`}
            image={previous.image}
            sizes={CARD_SIZES}
            className="hero-card__img is-leaving"
            loading="lazy"
          />
        )}
        {/* Above the fold on every viewport: never lazy. The first card is the LCP element on
            phones (the background fades in), so it gets the same high priority as the background. */}
        <Picture
          key={`cur-${current.projectId}-${version}`}
          image={current.image}
          sizes={CARD_SIZES}
          className={`hero-card__img${previous ? ' is-entering' : ''}`}
          fetchPriority={slot === 0 && version === 0 ? 'high' : undefined}
          // Cards swapped in later are created by React before they join their <picture>;
          // "lazy" defers the fetch until they are in the document, so only the AVIF/WebP
          // candidate the <picture> selects is downloaded (they are on screen, so it is immediate).
          loading={version === 0 ? undefined : 'lazy'}
          decoding="async"
        />
      </span>
      <span className="hero-card__shade" aria-hidden="true" />
      <span className="hero-card__text" key={`txt-${version}`} data-animate={previous ? '' : undefined}>
        <span className="hero-card__title">{title}</span>{' '}
        <span className="hero-card__subtitle">{project?.category}</span>
        <span className="visually-hidden">. Ver proyecto</span>
      </span>
      <span className="btn-circle hero-card__btn" aria-hidden="true">
        <ChevronArrow />
      </span>
    </Link>
  );
}
