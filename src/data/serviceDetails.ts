import type { ServiceId } from './services';

/**
 * Service page content (loaded with the service pages only, not on the home
 * page). Written as a starting point: Nervaliax should review it.
 */
export interface ServiceDetail {
  /** Page title in two lines: white, then amber. */
  headline: [string, string];
  intro: string[];
  includes: { title: string; text: string }[];
}

export const SERVICE_DETAILS: Record<ServiceId, ServiceDetail> = {
  'reformas-integrales': {
    headline: ['Toda tu casa,', 'un solo equipo'],
    intro: [
      'Una reforma integral es mucho más que cambiar acabados: es repensar cómo vives cada espacio. Nos encargamos de todo el proceso, desde la primera visita hasta la limpieza final, para que no tengas que coordinar gremios ni tomar decisiones a ciegas.',
      'Planificamos la obra por fases, con un calendario y un presupuesto detallados, y te mantenemos informado en cada paso. Albañilería, instalaciones y acabados avanzan coordinados para que el resultado sea coherente de principio a fin.',
    ],
    includes: [
      { title: 'Redistribución de espacios', text: 'Abrimos, unimos o dividimos estancias para ganar luz, amplitud y recorridos más cómodos.' },
      { title: 'Instalaciones nuevas', text: 'Renovamos electricidad y fontanería para que la vivienda sea segura y esté preparada para el uso actual.' },
      { title: 'Suelos y revestimientos', text: 'Pavimentos continuos, porcelánicos o de madera y revestimientos elegidos contigo.' },
      { title: 'Cocina y baños', text: 'Los integramos en el mismo proyecto para que toda la casa hable el mismo lenguaje.' },
      { title: 'Coordinación de la obra', text: 'Un único responsable organiza cada oficio y el calendario, para que no tengas que hacerlo tú.' },
      { title: 'Iluminación', text: 'Diseñamos la luz de cada estancia: general, ambiental y de acento.' },
    ],
  },
  banos: {
    headline: ['Calma visual,', 'precisión técnica'],
    intro: [
      'El baño es una de las estancias que más se usa y la que más exige a una reforma. Por eso cuidamos tanto lo que se ve como lo que no: impermeabilizaciones, pendientes, desagües y tomas de agua bien resueltos antes de colocar la primera pieza.',
      'Te ayudamos a elegir la distribución, la ducha o la bañera, el mueble, la grifería y los revestimientos para conseguir un espacio cómodo, fácil de limpiar y con una estética serena.',
    ],
    includes: [
      { title: 'Duchas a ras de suelo', text: 'Platos extraplanos o de obra, con mamparas a medida y pendientes bien ejecutadas.' },
      { title: 'Impermeabilización', text: 'Tratamos suelos y paredes expuestos al agua para proteger la vivienda a largo plazo.' },
      { title: 'Fontanería oculta', text: 'Cisternas empotradas, griferías termostáticas y tomas preparadas para cada pieza.' },
      { title: 'Gran formato', text: 'Piezas porcelánicas con menos juntas para una imagen continua y limpia.' },
      { title: 'Mobiliario e iluminación', text: 'Muebles suspendidos, espejos retroiluminados y luz indirecta.' },
      { title: 'Ventilación', text: 'Extracción adecuada para evitar humedades y condensaciones.' },
    ],
  },
  cocina: {
    headline: ['Cocinas a medida', 'para vivirlas'],
    intro: [
      'Una buena cocina empieza por la distribución: dónde se cocina, dónde se prepara y dónde se guarda. Estudiamos cómo la usas para proponerte un diseño práctico, con recorridos cortos y almacenaje donde lo necesitas.',
      'Después nos ocupamos de todo: instalaciones de agua, electricidad y extracción, montaje del mobiliario, encimeras, electrodomésticos integrados e iluminación bajo los muebles altos.',
    ],
    includes: [
      { title: 'Diseño y distribución', text: 'Lineal, en L, en U o con isla: elegimos contigo la solución que mejor aprovecha el espacio.' },
      { title: 'Mobiliario a medida', text: 'Módulos altos y bajos, columnas y frentes en madera, laca o estratificado.' },
      { title: 'Encimeras', text: 'Porcelánico, compacto, cuarzo o madera, con cortes precisos para placa y fregadero.' },
      { title: 'Electrodomésticos integrados', text: 'Hornos, placas, campanas y frigoríficos encastrados en el mobiliario.' },
      { title: 'Instalaciones', text: 'Tomas de agua, desagües, circuitos eléctricos dedicados y salida de humos.' },
      { title: 'Iluminación de trabajo', text: 'Tiras LED bajo los muebles altos y luz general bien repartida.' },
    ],
  },
  electricidad: {
    headline: ['Instalaciones seguras,', 'luz con intención'],
    intro: [
      'Una instalación eléctrica bien hecha no se ve, pero se nota cada día. Renovamos cuadros, circuitos y mecanismos para que tu vivienda sea segura, ordenada y esté preparada para todo lo que conectas hoy.',
      'También diseñamos la iluminación: puntos de luz, tiras LED, luz indirecta y exterior, pensados para cada estancia y para el ambiente que quieres conseguir.',
    ],
    includes: [
      { title: 'Renovación de la instalación', text: 'Nuevo cableado, circuitos independientes y protecciones adecuadas.' },
      { title: 'Cuadro eléctrico', text: 'Cuadros ordenados y señalizados, fáciles de entender y de mantener.' },
      { title: 'Mecanismos y tomas', text: 'Enchufes, interruptores y tomas de datos donde realmente los necesitas.' },
      { title: 'Iluminación interior', text: 'Focos empotrados, tiras LED y luz indirecta para cada ambiente.' },
      { title: 'Iluminación exterior', text: 'Fachadas, porches y jardines con soluciones aptas para exterior.' },
      { title: 'Preinstalaciones', text: 'Previsión para climatización, domótica o recarga de vehículo eléctrico.' },
    ],
  },
  fontaneria: {
    headline: ['El agua, donde', 'tiene que estar'],
    intro: [
      'La fontanería es la base de cualquier cocina o baño. Renovamos redes de agua fría y caliente, desagües y bajantes con materiales actuales para evitar fugas, ruidos y pérdidas de presión.',
      'Dejamos las instalaciones ocultas, y accesibles donde hace falta, y montamos sanitarios, griferías y electrodomésticos con conexiones bien resueltas.',
    ],
    includes: [
      { title: 'Redes de agua', text: 'Tuberías de agua fría y caliente renovadas con materiales actuales.' },
      { title: 'Desagües y bajantes', text: 'Pendientes correctas y uniones estancas para una evacuación sin problemas.' },
      { title: 'Sanitarios y griferías', text: 'Montaje de inodoros, lavabos, platos de ducha y grifería.' },
      { title: 'Tomas para electrodomésticos', text: 'Fregadero, lavavajillas y lavadora conectados en el lugar exacto.' },
      { title: 'Agua caliente', text: 'Conexión y sustitución de termos y calentadores.' },
      { title: 'Instalación oculta', text: 'Tuberías empotradas y registros accesibles para el mantenimiento.' },
    ],
  },
};

/** How every service is carried out (service pages). Generic on purpose: Nervaliax should review it. */
export const PROCESS: readonly { title: string; text: string }[] = [
  { title: 'Visita y escucha', text: 'Vemos el espacio contigo, tomamos medidas y entendemos cómo quieres vivirlo.' },
  { title: 'Propuesta y presupuesto', text: 'Te presentamos la solución, los materiales y un presupuesto detallado por partidas.' },
  { title: 'Ejecución coordinada', text: 'Un único equipo realiza cada fase, con un responsable que te mantiene informado.' },
  { title: 'Entrega y revisión', text: 'Revisamos contigo cada detalle antes de entregarte el espacio listo para usar.' },
];
