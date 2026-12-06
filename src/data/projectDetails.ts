import type { ProjectImage } from './projects';

/** Project page content (loaded with the project pages only). Nervaliax should review it. */
export interface ProjectDetail {
  intro: string[];
  scope: string[];
  finishes: string[];
  /** Second photograph of the project (Project_N_2), shown with the main one on the project page. */
  gallery: ProjectImage[];
}

const LANDSCAPE = 1672 / 941;
const PORTRAIT = 1199 / 1312;

export const PROJECT_DETAILS: Record<string, ProjectDetail> = {
  'instalacion-electrica': {
    intro: [
      'Renovación completa de la instalación eléctrica de una zona de paso. El nuevo cuadro reúne las protecciones de todos los circuitos en un único punto, ordenado y señalizado, y de él parten las canalizaciones que recorren paredes y techo.',
      'Lejos de esconderla, la instalación forma parte del diseño: tubos metálicos alineados, cajas de registro accesibles y mecanismos en gris oscuro, acompañados de focos empotrados y una línea de luz indirecta en todo el perímetro del techo.',
    ],
    scope: [
      'Nuevo cuadro eléctrico con protecciones por circuito',
      'Canalizaciones vistas en tubo metálico',
      'Cajas de registro accesibles para el mantenimiento',
      'Tomas de corriente dobles y mecanismos',
      'Focos empotrados en el techo',
      'Iluminación indirecta perimetral',
    ],
    finishes: [
      'Tubo metálico visto en paredes y techo',
      'Mecanismos en gris oscuro',
      'Paredes en acabado continuo claro',
      'Pavimento porcelánico gris',
      'Luz LED cálida',
    ],
    gallery: [
      {
        slug: 'proyecto-instalacion-electrica-2',
        aspect: 1671 / 941,
        alt: 'El mismo pasillo visto hacia la ventana, con el cuadro eléctrico abierto y las canalizaciones metálicas bajando por la pared',
      },
    ],
  },
  'cocina-moderna': {
    intro: [
      'Cocina lineal diseñada a medida que combina la calidez de la madera en los muebles bajos con un gris antracita mate en los altos. La encimera y el frente, en piedra oscura con vetas, unifican el conjunto en un acabado continuo y fácil de mantener.',
      'Una línea de luz bajo los muebles altos ilumina toda la zona de trabajo, y un panel de lamas de madera integra estantes abiertos iluminados. La cocina se abre al jardín y se completa con una península en el mismo material que la encimera.',
    ],
    scope: [
      'Diseño y distribución a medida',
      'Muebles bajos de madera sin tiradores',
      'Muebles altos en gris antracita mate',
      'Encimera, frente y península en piedra oscura',
      'Placa de inducción, campana y fregadero bajo encimera',
      'Estantes iluminados entre lamas de madera',
    ],
    finishes: [
      'Frentes en madera natural',
      'Muebles altos gris antracita mate',
      'Piedra oscura con vetas en encimera y frente',
      'Grifería en acero cepillado',
      'Iluminación LED cálida bajo los muebles',
    ],
    gallery: [
      {
        slug: 'proyecto-cocina-moderna-2',
        aspect: 1671 / 941,
        alt: 'Vista de la cocina desde la península, con la puerta acristalada abierta al jardín y los estantes iluminados entre lamas de madera',
      },
    ],
  },
  'bano-minimalista': {
    intro: [
      'Baño de líneas limpias en el que el porcelánico gris de gran formato cubre suelo y paredes para dar continuidad. La ducha, con mampara de perfil negro, rociador de techo y hornacina iluminada, ocupa todo un frente.',
      'El mueble suspendido de madera acanalada, con luz en su base, sostiene un lavabo negro sobre encimera. Un espejo retroiluminado de esquinas redondeadas y una línea de luz indirecta en el techo completan un ambiente cálido y sereno.',
    ],
    scope: [
      'Plato de ducha extraplano y mampara de perfil negro',
      'Rociador de techo y grifería negra',
      'Hornacina iluminada en la ducha',
      'Revestimiento porcelánico de gran formato',
      'Mueble suspendido con iluminación inferior',
      'Inodoro suspendido y espejo retroiluminado',
    ],
    finishes: [
      'Porcelánico gris de aspecto piedra',
      'Mueble de madera acanalada',
      'Lavabo y grifería en negro mate',
      'Mampara con perfilería negra',
      'Luz LED cálida indirecta',
    ],
    gallery: [
      {
        slug: 'proyecto-bano-minimalista-2',
        aspect: PORTRAIT,
        alt: 'El mismo baño desde otro ángulo, con el inodoro suspendido, la ducha acristalada y el mueble de madera iluminado en su base',
      },
    ],
  },
  'salon-diafano': {
    intro: [
      'Reforma de la zona de día para crear un único espacio abierto de salón y comedor. La pared de la televisión, revestida en piedra oscura entre lamas de madera, es el eje de la estancia, con un mueble suspendido y estantes integrados.',
      'La iluminación está pensada por capas: focos empotrados, luz indirecta en el techo y bajo el mueble, y una lámpara circular sobre la mesa del comedor. Los grandes ventanales correderos conectan el interior con el jardín.',
    ],
    scope: [
      'Redistribución en un espacio abierto de salón y comedor',
      'Pared de televisión en piedra con lamas de madera',
      'Mueble suspendido y estantes integrados',
      'Iluminación indirecta en el techo y bajo el mueble',
      'Focos empotrados y lámpara circular sobre el comedor',
      'Pavimento porcelánico continuo',
    ],
    finishes: [
      'Revestimiento de piedra oscura',
      'Lamas y mueble en madera natural',
      'Pavimento porcelánico claro',
      'Ventanales correderos de perfil negro',
      'Luz LED cálida indirecta',
    ],
    gallery: [
      {
        slug: 'proyecto-salon-diafano-2',
        aspect: LANDSCAPE,
        alt: 'El comedor con mesa de madera y lámpara circular en primer plano, y al fondo el salón y el ventanal abierto al jardín',
      },
    ],
  },
};
