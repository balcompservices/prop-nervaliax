import type { CSSProperties } from 'react';
import { PROCESS } from '../data/serviceDetails';
import { pad2 } from '../data/site';
import { Reveal } from './Reveal';
import { SplitWords } from './SplitWords';

/** "Cómo trabajamos": four steps on a hairline that draws itself as the section reveals. */
export function ProcessSteps() {
  return (
    <Reveal className="page-section process" aria-labelledby="process-title">
      <div className="container">
        <div className="section-head">
          <p className="label label--section reveal" style={{ '--rule-w': 45 } as CSSProperties}>
            Cómo trabajamos
          </p>
          <h2 id="process-title" className="section-title word-reveal">
            <SplitWords text="Un plan claro," start={1} />
            <br />
            <span className="accent">
              <SplitWords text="paso a paso" start={4} />
            </span>
          </h2>
        </div>
        <div className="process__track">
          <span className="process__line reveal-rule" aria-hidden="true" />
          <ol className="process__steps">
          {PROCESS.map((step, i) => (
            <li key={step.title} className="process__step reveal" style={{ '--i': i + 2 } as CSSProperties}>
              <span className="process__index" aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <h3 className="process__title">{step.title}</h3>
              <p className="process__text">{step.text}</p>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </Reveal>
  );
}
