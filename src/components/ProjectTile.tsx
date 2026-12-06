import type { CSSProperties } from 'react';
import type { Project } from '../data/projects';
import { pad2 } from '../data/site';
import { Link } from './Link';
import { paths } from '../lib/routes';
import { ChevronArrow, LocationIcon } from './Icons';
import { Picture } from './Picture';

/** Portrait 4:5 tile: ≈ 1/3 of the content width on desktop, 1/2 on tablet, full width on phones. */
const tileSizes = (aspect: number) => {
  const cover = (vw: number) => `${Math.ceil(Math.max(vw, vw * 1.25 * aspect))}vw`;
  return `(min-width: 1024px) ${cover(30)}, (min-width: 640px) ${cover(46)}, ${cover(92)}`;
};

interface ProjectTileProps {
  project: Project;
  /** Position in the full list (01–06), shown in the corner. */
  number?: number;
  style?: CSSProperties;
  headingLevel?: 'h2' | 'h3';
}

/** Project card used on the Projects, project and service pages (same language as the home cards). */
export function ProjectTile({ project, number, style, headingLevel: Heading = 'h3' }: ProjectTileProps) {
  return (
    <Link to={paths.project(project.id)} className="project-tile" style={style}>
      <Picture
        image={project.image.slug}
        sizes={tileSizes(project.image.aspect)}
        className="project-tile__img"
        style={{ objectPosition: project.image.cardPosition }}
        loading="lazy"
        decoding="async"
      />
      <span className="project-tile__glass" aria-hidden="true" />
      <span className="project-tile__effect" aria-hidden="true" />
      {number !== undefined && (
        <span className="project-tile__index" aria-hidden="true">
          {pad2(number)}
        </span>
      )}
      <span className="project-tile__text">
        <span className="project-tile__category">{project.category}</span>
        <Heading className="project-tile__title">
          {project.title} {project.accent}
        </Heading>
        {project.location && (
          <span className="project-tile__location">
            <LocationIcon />
            {project.location}
          </span>
        )}
      </span>
      <span className="btn-circle project-tile__btn" aria-hidden="true">
        <ChevronArrow />
      </span>
    </Link>
  );
}
