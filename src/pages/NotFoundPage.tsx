import type { CSSProperties } from 'react';
import { ArrowIcon } from '../components/Icons';
import { SplitWords } from '../components/SplitWords';
import { Link } from '../components/Link';
import { paths } from '../lib/routes';
import './pages.css';

export function NotFoundPage() {
  return (
    <header className="page-hero page-hero--plain page-hero--center intro">
      <div className="page-hero__glow" aria-hidden="true" />
      <div className="container page-hero__content">
        <p className="label label--section rise" style={{ '--rule-w': 25 } as CSSProperties}>
          Error 404
        </p>
        <h1 className="page-title">
          <SplitWords text="Esta página" start={1} />
          <br />
          <span className="accent">
            <SplitWords text="no existe" start={3} />
          </span>
        </h1>
        <p className="body-text page-hero__lead rise" style={{ '--i': 4 } as CSSProperties}>
          Puede que la dirección haya cambiado. Vuelve al inicio o descubre nuestros proyectos.
        </p>
        <div className="service-hero__actions rise" style={{ '--i': 5 } as CSSProperties}>
          <Link to={paths.home} className="btn-primary">
            Volver al inicio
            <ArrowIcon />
          </Link>
          <Link to={paths.projects} className="btn-glass glass">
            <span>Ver proyectos</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}
