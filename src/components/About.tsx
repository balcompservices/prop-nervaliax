import type { CSSProperties } from 'react';
import { useReveal } from '../hooks/useReveal';
import { coverWidth, DESKTOP_MEDIA, designVw } from '../lib/images';
import { paths } from '../lib/routes';
import { ArrowIcon } from './Icons';
import { Link } from './Link';
import { Picture } from './Picture';
import { SplitWords } from './SplitWords';
import './About.css';

/** 964 × 900 picture area on desktop (same box as Services, mirrored); full width below. */
const ABOUT_SIZES = `${DESKTOP_MEDIA} ${designVw(coverWidth(964, 900, 1672 / 941))}, (min-width: 768px) 100vw, 134vw`;

/** Home "Nosotros" section. Copy written as a starting point: Nervaliax should review it. */
const PILLARS = [
  { title: 'Rigor técnico', text: 'Instalaciones bien resueltas antes del primer acabado.' },
  { title: 'Diseño con sentido', text: 'Espacios bonitos que funcionan en el día a día.' },
  { title: 'Trato directo', text: 'Un responsable que te acompaña de principio a fin.' },
];

export function About() {
  // Text entrance replays each time the reader arrives at the section.
  const [ref, revealed] = useReveal<HTMLElement>(0.25);

  return (
    <section id="nosotros" ref={ref} className={`about${revealed ? ' is-revealed' : ''}`} aria-labelledby="about-title">
      <div className="about__glow" aria-hidden="true" />
      <div className="about__picture" aria-hidden="true">
        <div className="about__picture-crop">
          <Picture image="nosotros" sizes={ABOUT_SIZES} loading="lazy" decoding="async" />
        </div>
      </div>

      <div className="about__content">
        <p className="label label--section reveal" style={{ '--i': 0, '--rule-w': 45 } as CSSProperties}>
          Nosotros
        </p>
        <h2 id="about-title" className="about__title word-reveal" style={{ '--reveal-base': '80ms' } as CSSProperties}>
          <SplitWords text="Un solo equipo," start={1} />
          <br />
          <span className="accent">
            <SplitWords text="todas las fases" start={4} />
          </span>
        </h2>
        <p className="about__lead reveal" style={{ '--i': 3 } as CSSProperties}>
          Reunimos en un mismo equipo a los oficios que intervienen en una reforma. Planificamos, coordinamos y ejecutamos cada
          fase con un único interlocutor, para que el resultado se parezca a lo que imaginaste.
        </p>
        <ol className="about__pillars">
          {PILLARS.map((pillar, i) => (
            <li key={pillar.title} className="about__pillar reveal" style={{ '--i': 4 + i } as CSSProperties}>
              <span className="about__pillar-index" aria-hidden="true">
                {`0${i + 1}`}
              </span>
              <span>
                <strong className="about__pillar-title">{pillar.title}</strong>
                <span className="about__pillar-text">{pillar.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link to={paths.about} className="btn-glass glass about__btn reveal" style={{ '--i': 7 } as CSSProperties}>
          <span>Conocer Nervaliax</span>
          <ArrowIcon />
        </Link>
      </div>
    </section>
  );
}