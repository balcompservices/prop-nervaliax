import type { CSSProperties } from 'react';
import { DESKTOP_MEDIA, designVw } from '../lib/images';
import { Link } from './Link';
import { paths } from '../lib/routes';
import { ArrowIcon } from './Icons';
import { Picture } from './Picture';
import { Reveal } from './Reveal';
import { SplitWords } from './SplitWords';

/** Closing call to action of the content pages, on the Contact photograph. */
export function CtaBand({ title = ['Cada proyecto', 'empieza con un plan'], text }: { title?: [string, string]; text?: string }) {
  const firstWords = title[0].split(/\s+/).length;
  return (
    <Reveal className="cta-band" aria-labelledby="cta-band-title">
      <div className="cta-band__picture" aria-hidden="true">
        <Picture image="contacto" sizes={`${DESKTOP_MEDIA} ${designVw(1025)}, 100vw`} loading="lazy" decoding="async" />
      </div>
      <div className="container cta-band__inner">
        <p className="label label--section reveal" style={{ '--i': 0, '--rule-w': 45 } as CSSProperties}>
          Contacto
        </p>
        <h2 id="cta-band-title" className="section-title word-reveal">
          <SplitWords text={title[0]} start={1} />
          <br />
          <span className="accent">
            <SplitWords text={title[1]} start={1 + firstWords} />
          </span>
        </h2>
        <p className="body-text cta-band__text reveal" style={{ '--i': 3 } as CSSProperties}>
          {text ?? 'Cuéntanos qué espacio quieres transformar. Revisaremos tu idea y te propondremos un plan claro, con trato directo de principio a fin.'}
        </p>
        <Link to={paths.contact} className="btn-primary cta-band__btn reveal" style={{ '--i': 4 } as CSSProperties}>
          Solicitar presupuesto
          <ArrowIcon />
        </Link>
      </div>
    </Reveal>
  );
}
