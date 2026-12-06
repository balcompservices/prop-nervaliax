import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { SERVICES, type Service } from '../data/services';
import { pad2 } from '../data/site';
import { useAutoplay } from '../hooks/useAutoplay';
import { useCrossfade } from '../hooks/useCrossfade';
import { useInView } from '../hooks/useInView';
import { useReveal } from '../hooks/useReveal';
import { useSwipe } from '../hooks/useSwipe';
import { coverWidth, DESKTOP_MEDIA, designVw } from '../lib/images';
import { Link } from './Link';
import { paths } from '../lib/routes';
import { ArrowIcon } from './Icons';
import { Picture } from './Picture';
import { Swap } from './Swap';
import './Services.css';

/** Time each service stays on screen (keyboard focus in the section pauses it). */
const SERVICE_DURATION = 4500;

/**
 * The 964 × 900 picture area is covered by 16:9 photos, so they are drawn
 * ≈1600 px wide on desktop. On phones the area is 16:10 and full-bleed.
 */
const SERVICE_SIZES = `${DESKTOP_MEDIA} ${designVw(coverWidth(964, 900, 16 / 9))}, (min-width: 768px) 100vw, 111vw`;

export function Services() {
  const [sectionRef, inView] = useInView<HTMLElement>({ threshold: 0.35 });
  // Text entrance replays each time the reader arrives at the section.
  const [revealRef, revealed, seen] = useReveal<HTMLDivElement>(0.25);
  const { index, direction, goTo, next, prev, progressRef, pauseHandlers, running } = useAutoplay({
    count: SERVICES.length,
    duration: SERVICE_DURATION,
    active: inView,
    // Keeps rotating under the mouse, like Projects (only keyboard focus pauses it).
    pauseOnHover: false,
  });
  const service = SERVICES[index];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useSwipe({ onNext: next, onPrev: prev });
  // Image to have ready before it is needed: the tab under the pointer, otherwise the next service.
  const [intent, setIntent] = useState<number | null>(null);
  const upcoming = SERVICES[intent ?? (index + 1) % SERVICES.length];

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let target: number | null = null;
    if (event.key in keys) target = (index + keys[event.key] + SERVICES.length) % SERVICES.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = SERVICES.length - 1;
    if (target === null) return;
    event.preventDefault();
    goTo(target);
    tabRefs.current[target]?.focus();
  };

  return (
    <section
      id="servicios"
      ref={sectionRef}
      className={`services${revealed ? ' is-revealed' : ''}`}
      aria-roledescription="carrusel"
      aria-labelledby="services-label"
    >
      <div className="services__glow" aria-hidden="true" />

      {/* The upcoming image is only prepared once the section is on screen (not during page load). */}
      <ServicePicture service={service} upcoming={seen ? upcoming : null} direction={direction} />

      <div ref={revealRef} className="services__stage" {...pauseHandlers} {...swipe}>
        <div className="services__intro">
          <h2 id="services-label" className="label label--section reveal" style={{ '--i': 0, '--rule-w': 25 } as CSSProperties}>
            Servicios
          </h2>

          <div className="services__number-wrap reveal" style={{ '--i': 1 } as CSSProperties} aria-hidden="true">
            <Swap className="services__number" variant="mask" item={index} direction={direction} render={(i) => pad2(i + 1)} />
          </div>

          <div className="services__tabs reveal" role="tablist" aria-label="Servicios" aria-orientation="vertical" style={{ '--i': 3 } as CSSProperties}>
            {SERVICES.map((item, i) => (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`service-tab-${item.id}`}
                aria-selected={i === index}
                aria-controls="service-panel"
                tabIndex={i === index ? 0 : -1}
                className={`services__tab${i === index ? ' is-active' : ''}`}
                onClick={() => goTo(i)}
                onKeyDown={onTabKey}
                onPointerEnter={() => setIntent(i)}
                onPointerLeave={() => setIntent(null)}
              >
                <span className="services__tab-line">
                  {i === index && <span className="services__tab-progress" ref={progressRef} />}
                </span>
                <span className="visually-hidden">{item.title}</span>
              </button>
            ))}
          </div>

        </div>

        {/* Live region only while the rotation is stopped, so automatic changes are not announced. */}
        <div
          id="service-panel"
          className="services__text"
          role="tabpanel"
          aria-labelledby={`service-tab-${service.id}`}
          aria-live={running ? 'off' : 'polite'}
        >
          <div className="reveal" style={{ '--i': 1 } as CSSProperties}>
            <Swap
              as="h3"
              className="services__title"
              variant="mask"
              item={service}
              direction={direction}
              delay={70}
              sizers={SERVICES}
              render={(s) => <span className="services__title-text">{s.title}</span>}
            />
          </div>
          <div className="reveal" style={{ '--i': 2 } as CSSProperties}>
            <Swap className="services__desc" item={service} sizers={SERVICES} direction={direction} delay={150} render={(s) => s.description} />
          </div>
          {/* Follows the description, whatever its length. */}
          <Link
            to={paths.service(service.id)}
            className="btn-glass glass services__btn reveal"
            style={{ '--i': 4 } as CSSProperties}
            aria-label={`Ver servicio: ${service.title}`}
          >
            <span>Ver servicio</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ServicePicture({ service, upcoming, direction }: { service: Service; upcoming: Service | null; direction: number }) {
  const layers = useCrossfade(service);
  const shown = new Set(layers.map((layer) => layer.item.id));

  return (
    <div className="services__picture" data-dir={direction}>
      <div className="services__picture-mask">
        {layers.map((layer) => (
          <Picture
            key={layer.key}
            image={layer.item.image.slug}
            sizes={SERVICE_SIZES}
            alt={layer.state === 'idle' || layer.state === 'entering' ? layer.item.image.alt : ''}
            aria-hidden={layer.state === 'pending' || layer.state === 'leaving' ? true : undefined}
            className={`services__img is-${layer.state}`}
            style={{ objectPosition: layer.item.image.position }}
            loading="lazy"
            decoding="async"
            onAnimationEnd={layer.onAnimationEnd}
            {...layer.imageProps}
          />
        ))}
        {/* Hidden copy of the upcoming image: same sizes → same file the browser will pick later.
            Lazy, so nothing is fetched until the section approaches the viewport. */}
        {upcoming && !shown.has(upcoming.id) && (
          <Picture
            key={`preload-${upcoming.id}`}
            image={upcoming.image.slug}
            sizes={SERVICE_SIZES}
            className="services__img is-preload"
            style={{ objectPosition: upcoming.image.position }}
            aria-hidden
            loading="lazy"
            decoding="async"
          />
        )}
      </div>
    </div>
  );
}
