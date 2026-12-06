import { useState, type CSSProperties } from 'react';
import { SERVICES } from '../data/services';
import { pad2 } from '../data/site';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CtaBand } from '../components/CtaBand';
import { ChevronArrow } from '../components/Icons';
import { Picture } from '../components/Picture';
import { ProcessSteps } from '../components/ProcessSteps';
import { Reveal } from '../components/Reveal';
import { SplitWords } from '../components/SplitWords';
import { useCrossfade } from '../hooks/useCrossfade';
import { Link } from '../components/Link';
import { paths } from '../lib/routes';
import './pages.css';

export function ServicesPage() {
  // Desktop: the photograph beside the list follows the service under the pointer / focus.
  const [active, setActive] = useState(0);

  return (
    <>
      <header className="page-hero page-hero--plain intro">
        <div className="page-hero__glow" aria-hidden="true" />
        <div className="container page-hero__content">
          <Breadcrumbs className="rise" items={[{ label: 'Inicio', to: paths.home }, { label: 'Servicios' }]} />
          <p className="label label--section rise" style={{ '--i': 1, '--rule-w': 25 } as CSSProperties}>
            Servicios
          </p>
          <h1 className="page-title">
            <SplitWords text="Todo lo que tu reforma" start={1} />
            <br />
            <span className="accent">
              <SplitWords text="necesita" start={5} />
            </span>
          </h1>
          <p className="body-text page-hero__lead rise" style={{ '--i': 6 } as CSSProperties}>
            Un único equipo para cada fase de la obra: de la distribución a los acabados, con instalaciones bien resueltas y un trato
            directo de principio a fin.
          </p>
        </div>
      </header>

      <Reveal className="page-section page-section--tight container services-index" threshold={0.1} aria-label="Listado de servicios">
        <ol className="service-rows">
          {SERVICES.map((service, i) => (
            <li key={service.id} className="reveal" style={{ '--i': i } as CSSProperties}>
              <Link
                to={paths.service(service.id)}
                className={`service-row${i === active ? ' is-active' : ''}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span className="service-row__number" aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <span className="service-row__body">
                  <span className="service-row__title">{service.title}</span>
                  <span className="service-row__summary">{service.summary}</span>
                </span>
                <span className="btn-circle service-row__btn" aria-hidden="true">
                  <ChevronArrow />
                </span>
                {/* Phones and tablets: the photograph sits in the row itself. */}
                <span className="service-row__thumb" aria-hidden="true">
                  <Picture
                    image={service.image.slug}
                    sizes="(min-width: 768px) 280px, 100vw"
                    style={{ objectPosition: service.image.position }}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <ServicePreview index={active} />
      </Reveal>

      <ProcessSteps />
      <CtaBand />
    </>
  );
}

function ServicePreview({ index }: { index: number }) {
  const service = SERVICES[index];
  const layers = useCrossfade(service);
  return (
    <div className="services-index__preview reveal" style={{ '--i': 2 } as CSSProperties} aria-hidden="true">
      {layers.map((layer) => (
        <Picture
          key={layer.key}
          image={layer.item.image.slug}
          sizes="(min-width: 1024px) 80vw, 100vw"
          className={`services-index__img is-${layer.state}`}
          style={{ objectPosition: layer.item.image.position }}
          loading="lazy"
          decoding="async"
          onAnimationEnd={layer.onAnimationEnd}
          {...layer.imageProps}
        />
      ))}
      <span className="services-index__caption">
        <span>{pad2(index + 1)}</span> {service.title}
      </span>
    </div>
  );
}
