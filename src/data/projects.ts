import type { ImageSlug } from '../lib/images';
import type { ServiceId } from './services';

export type ProjectCategory = 'Instalaciones' | 'Diseño a medida' | 'Reforma integral';

export interface ProjectImage {
  slug: ImageSlug;
  /** Source aspect ratio (width / height), used to compute `sizes` under object-fit: cover. */
  aspect: number;
  /** Spanish alternative text. */
  alt: string;
}

export interface Project {
  id: string;
  /** First word (white) and second word (accent) of the title, as in the design. */
  title: string;
  accent: string;
  category: ProjectCategory;
  location?: string;
  /** Services involved, for the filters and the links between pages. */
  services: ServiceId[];
  description: string;
  /** Main photograph (Project_N_1): cards, featured background and page header. */
  image: ProjectImage & {
    /** Focal point when used as the full-bleed background. */
    backgroundPosition: string;
    /** Focal point inside the cards. */
    cardPosition: string;
  };
}

const LANDSCAPE = 1672 / 941;
const PORTRAIT = 1199 / 1312;

/**
 * Projects, one per folder in src/assets/images/Projects (two photographs each;
 * the second one and the page texts are in projectDetails.ts). Names,
 * categories and every text describe what Nervaliax's photographs show and are
 * written as a starting point: Nervaliax should review them. No location is given
 * because none has been provided for these projects.
 */
export const PROJECTS: readonly Project[] = [
  {
    id: 'instalacion-electrica',
    title: 'Instalación',
    accent: 'Eléctrica',
    category: 'Instalaciones',
    services: ['electricidad'],
    description:
      'Nuevo cuadro eléctrico y canalizaciones vistas en tubo metálico, con tomas, mecanismos e iluminación indirecta en todo el perímetro del techo.',
    image: {
      slug: 'proyecto-instalacion-electrica-1',
      aspect: LANDSCAPE,
      alt: 'Pasillo con el cuadro eléctrico abierto, tubos metálicos vistos en paredes y techo, enchufes y luz indirecta en el techo',
      backgroundPosition: '50% 50%',
      cardPosition: '22% 50%',
    },
  },
  {
    id: 'cocina-moderna',
    title: 'Cocina',
    accent: 'moderna',
    category: 'Diseño a medida',
    services: ['cocina', 'electricidad', 'fontaneria'],
    description:
      'Muebles bajos en madera y altos en gris antracita, encimera y frente de piedra oscura y estantes iluminados entre lamas de madera, con salida directa al jardín.',
    image: {
      slug: 'proyecto-cocina-moderna-1',
      aspect: LANDSCAPE,
      alt: 'Cocina con muebles bajos de madera, muebles altos gris antracita, frente de piedra oscura con luz bajo los muebles y estantes iluminados',
      backgroundPosition: '50% 50%',
      cardPosition: '38% 50%',
    },
  },
  {
    id: 'bano-minimalista',
    title: 'Baño',
    accent: 'Minimalista',
    category: 'Diseño a medida',
    services: ['banos', 'fontaneria', 'electricidad'],
    description:
      'Ducha con mampara de perfil negro y hornacina iluminada, mueble suspendido de madera acanalada con lavabo negro sobre encimera y espejo retroiluminado.',
    image: {
      slug: 'proyecto-bano-minimalista-1',
      aspect: PORTRAIT,
      alt: 'Baño con ducha de mampara negra, revestimiento gris de gran formato, mueble suspendido de madera acanalada, lavabo negro y espejo retroiluminado',
      backgroundPosition: '50% 45%',
      cardPosition: '50% 50%',
    },
  },
  {
    id: 'salon-diafano',
    title: 'Salón',
    accent: 'Diáfano',
    category: 'Reforma integral',
    services: ['reformas-integrales', 'electricidad'],
    description:
      'Salón comedor abierto con pared de televisión en piedra y lamas de madera, mueble suspendido iluminado y grandes ventanales hacia el jardín.',
    image: {
      slug: 'proyecto-salon-diafano-1',
      aspect: LANDSCAPE,
      alt: 'Salón abierto con sofá, pared de televisión en piedra oscura entre lamas de madera, mueble suspendido iluminado y comedor junto al ventanal',
      backgroundPosition: '50% 50%',
      cardPosition: '58% 50%',
    },
  },
];

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = ['Reforma integral', 'Diseño a medida', 'Instalaciones'];

export const findProject = (id: string | undefined) => PROJECTS.find((project) => project.id === id);

export interface FeaturedProject {
  /** Project opened when the card is clicked; title and subtitle come from it. */
  projectId: string;
  /** Pre-cropped to the visible band (see scripts/build-images.mjs). */
  image: ImageSlug;
}

/**
 * Hero "Proyectos destacados" strip (Figma: F.PROJECTS). Each photograph in
 * Hero/ is the main photograph of one of the projects.
 */
export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
  { projectId: 'cocina-moderna', image: 'destacado-cocina' },
  { projectId: 'bano-minimalista', image: 'destacado-bano' },
  { projectId: 'salon-diafano', image: 'destacado-salon' },
];
