import type { ImageSlug } from '../lib/images';

export type ServiceId = 'reformas-integrales' | 'banos' | 'cocina' | 'electricidad' | 'fontaneria';

export interface Service {
  id: ServiceId;
  title: string;
  /** Copy shown in the home Services section. */
  description: string;
  /** One sentence for lists, cards and the page meta description. */
  summary: string;
  image: {
    slug: ImageSlug;
    /** Spanish alternative text describing what the photograph shows. */
    alt: string;
    /** Focal point for object-fit: cover. On desktop the gradient mask keeps only the upper-right
        part of the picture fully visible, so the subject is placed there. */
    position: string;
  };
}

/** Services in the order defined for the site. "Baños" home copy comes from the Figma frame. */
export const SERVICES: readonly Service[] = [
  {
    id: 'reformas-integrales',
    title: 'Reformas integrales',
    description:
      'Transformamos viviendas completas con un único equipo y un plan claro. Coordinamos cada fase de la obra, de la distribución a los acabados, para que el resultado se adapte a tu forma de vivir.',
    summary: 'Reformamos viviendas completas con un único equipo, un plan claro y un solo interlocutor de principio a fin.',
    image: {
      slug: 'servicio-reformas-integrales',
      alt: 'Salón y cocina abiertos con suelo continuo, iluminación indirecta y mueble de televisión en madera',
      position: '85% 50%',
    },
  },
  {
    id: 'banos',
    title: 'Baños',
    description:
      'Diseñamos y ejecutamos reformas integrales de baños donde la precisión técnica se une a la calma visual. Cuidamos cada detalle: desde la impermeabilización y la fontanería oculta hasta la iluminación indirecta y la colocación de revestimientos de gran formato.',
    summary: 'Baños reformados con precisión técnica: impermeabilización, fontanería oculta, iluminación y revestimientos de gran formato.',
    image: {
      slug: 'servicio-banos',
      alt: 'Baño con ducha acristalada, espejo circular retroiluminado y mueble de lavabo de madera',
      position: '68% 50%',
    },
  },
  {
    id: 'cocina',
    title: 'Cocina',
    description:
      'Cocinas montadas a medida, pensadas para el día a día. Definimos la distribución, el mobiliario, las encimeras y las instalaciones para que cada módulo encaje con precisión y dure en el tiempo.',
    summary: 'Cocinas a medida pensadas para el día a día: distribución, mobiliario, encimeras e instalaciones.',
    image: {
      slug: 'servicio-cocina',
      alt: 'Cocina con isla de piedra y madera, taburetes y panel de lamas de madera',
      position: '70% 50%',
    },
  },
  {
    id: 'electricidad',
    title: 'Electricidad',
    description:
      'Instalaciones eléctricas seguras y ordenadas, desde la renovación completa de la instalación hasta la iluminación que da carácter a cada espacio, por dentro y por fuera.',
    summary: 'Instalaciones eléctricas seguras y ordenadas, e iluminación que da carácter a cada espacio.',
    image: {
      slug: 'servicio-electricidad',
      alt: 'Enchufes empotrados sobre encimera de piedra con tira de luz LED bajo los muebles altos',
      position: '72% 50%',
    },
  },
  {
    id: 'fontaneria',
    title: 'Fontanería',
    description:
      'Renovamos redes de agua y desagües, y montamos sanitarios y griferías con instalaciones fiables, ocultas y preparadas para durar.',
    summary: 'Redes de agua y desagües renovados, sanitarios y griferías montados con instalaciones fiables y ocultas.',
    image: {
      slug: 'servicio-fontaneria',
      alt: 'Mueble de fregadero abierto con las tomas de agua y el desagüe a la vista',
      position: '30% 50%',
    },
  },
];

export const findService = (id: string | undefined) => SERVICES.find((service) => service.id === id);
