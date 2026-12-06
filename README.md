# Nervaliax Reformas e Instalaciones — web

Implementación del diseño de Figma (archivo **"AYCO Instalaciones"**, nombre anterior de la marca; página *Desktop*: HERO, SERVICES, PROJECTS, CONTACT),
más las páginas de proyectos y servicios construidas con el mismo lenguaje visual.

## Páginas

| URL | Contenido |
| --- | --- |
| `/` | Inicio (las cuatro secciones del diseño) |
| `/proyectos` | Todos los proyectos, filtrables por categoría y servicio (`?categoria=…&servicio=…`) |
| `/proyectos/<id>` | Ficha completa de un proyecto |
| `/servicios` | Todos los servicios |
| `/servicios/<id>` | Página completa de un servicio |
| `/nosotros` | Sobre Nervaliax (la home tiene además una sección "Nosotros" tras Proyectos) |

- Datos: `src/data/projects.ts` y `src/data/services.ts`. Añadir un proyecto o servicio ahí crea su página,
  su entrada en los filtros, en el sitemap y en el prerender.
- **Contenido pendiente de revisión por Nervaliax**: los textos de las fichas de proyecto, de las páginas de
  servicio y de Nosotros (`src/data/about.ts`, `src/components/About.tsx`) son una propuesta inicial.
- Proyectos: una carpeta por proyecto en `src/assets/images/Projects/Project_N/` con dos fotos; la `_1` es
  la principal (tarjetas, fondo, cabecera) y ambas se muestran en la ficha.
- Rutas: router propio sin dependencias (`src/lib/router.ts`, `src/components/Link.tsx`, `src/lib/routes.ts`).
  Los enlaces son `<a href>` normales; con JavaScript la página cambia sin recargar, con View Transitions
  donde el navegador las soporta.

## Stack

- Vite + React + TypeScript, CSS sin frameworks (un archivo por componente).
- Tipografías auto-alojadas con Fontsource: **Plus Jakarta Sans** (títulos, menú, botones) e **Inter** (párrafos).
- Sin librerías de animación: transiciones CSS + un único bucle `requestAnimationFrame` por carrusel.

```bash
npm install
npm run dev        # desarrollo
npm run build      # imágenes + typecheck + build + HTML prerenderizado en dist/
npm run preview    # sirve dist/ como un hosting estático (cada página en su carpeta)
npm run lint
npm run images     # regenera solo las imágenes optimizadas
```

## Cómo se escala el diseño

El escritorio está maquetado sobre el frame de 1440 × 900 de Figma. Cada medida se escribe como
`calc(N * var(--u))`, donde `N` son los px de Figma y `--u` es un píxel de diseño
(`min(ancho / 1440, alto / 900)`, ver `src/styles/tokens.css`). Así cada sección encaja en la pantalla
igual que el frame en Figma. Por debajo de 1024 px de ancho (o 560 px de alto) se usa un layout propio
para tablet y móvil.

## Tamaños de texto y botones

Todos los textos usan la escala de `src/styles/tokens.css` (`--fs-display`, `--fs-title`, `--fs-subtitle`,
`--fs-h3`, `--fs-card`, `--fs-lead`, `--fs-body`, `--fs-small`, `--fs-overline`, `--fs-label`), con un valor
para móvil, otro para tablet y otro para escritorio (escalado con el frame y con máximos para pantallas
grandes). Todos los botones (`.btn-primary`, `.btn-glass` y el CTA del menú) comparten `--btn-*`: misma
altura, texto, relleno y ancho mínimo. Para cambiar un tamaño en toda la web, se cambia el token.

## Movimiento

- `src/styles/base.css`: sistema de *reveal* común (`.reveal`, `.reveal-line`, `.reveal-rule`).
- `src/components/Swap.tsx`: transición de salida/entrada de textos usada en Servicios, Proyectos y tarjetas del hero.
- `src/hooks/useAutoplay.ts`: índice + autoplay (4,5 s en servicios y proyectos). Se pausa fuera de
  pantalla, con foco de teclado, con la pestaña oculta y con `prefers-reduced-motion`. Con el ratón
  encima sigue girando (opción `pauseOnHover`, desactivada en Servicios y Proyectos). La navegación manual reinicia el temporizador.
- `src/hooks/useReveal.ts`: los textos de cada sección se animan cada vez que se llega a ella.
- `src/styles/motion.css`: títulos palabra a palabra (`SplitWords`), entrada de cabeceras de página y
  transición entre páginas.
- `src/hooks/useCrossfade.ts`: fundido de imágenes de Servicios y Proyectos. Una imagen nueva no se muestra
  hasta estar descargada y decodificada; la anterior se retira al terminar el fundido (sin fotogramas vacíos).
- La entrada del hero es solo CSS (no espera a JavaScript) porque es la zona del LCP.

## Formulario de contacto — punto de integración

No existe backend. El envío está en `src/lib/contact.ts`:

1. Copia `.env.example` a `.env`.
2. Define `VITE_CONTACT_ENDPOINT` con una URL que acepte un `POST` JSON
   (`{ nombre, email, telefono?, servicio, mensaje, origen, fecha }`).

Sin endpoint, el formulario valida pero **muestra un error** en lugar de fingir el envío.
`VITE_CONTACT_DEMO=true` solo sirve para presentaciones: muestra el estado de éxito con el aviso
"Modo demostración" y no envía nada.

## Imágenes

- **Originales** (alta calidad, nunca se modifican): `src/assets/images/<Sección>/`.
- **Derivados** optimizados: `src/assets/optimized/` + `manifest.json`, generados por
  `scripts/build-images.mjs` (`npm run images`, se ejecuta también antes de cada build y solo regenera
  lo que ha cambiado). AVIF (q60) como formato principal y WebP (q80) como alternativa; anchos según el
  tamaño real de render (`object-fit: cover` incluido) y nunca mayores que el original.
- Para añadir o cambiar una foto: sustituye el original, ajusta su entrada en `IMAGES` del script si cambia
  de proporción y ejecuta `npm run images`. En código se usa `<Picture image="slug" sizes="…" />`
  (`src/components/Picture.tsx`, `src/lib/images.ts`).
- `public/og-image.jpg`, `favicon.png`, `apple-touch-icon.png` y `logo.png` también salen del script. El logo
  (`Logo/Logo.png`, gris oscuro y naranja) se usa en la web en su versión invertida (blanco y naranja) por el fondo oscuro.
- `_figma/frames/` contiene solo los renders de referencia de los frames de Figma (no se publican).

## Carga y rendimiento

- Cada página se **prerenderiza** en el build (`src/entry-server.tsx` + `scripts/prerender.mjs`) en su propio
  `dist/<ruta>/index.html` (más `dist/404.html`) con su título y descripción, y React la hidrata.
  Sirve en cualquier hosting estático que resuelva `/proyectos` → `/proyectos/index.html`.
- Código por página: la home va en el bundle principal; cada otra página (y sus textos de
  `src/data/projectDetails.ts` / `serviceDetails.ts`) es un chunk propio (`src/pages/lazy.ts`). El HTML
  prerenderizado de cada página enlaza su CSS y precarga su JS; al navegar, el chunk se descarga al pasar
  el ratón por el enlace y siempre antes de cambiar de página, así que nunca se ve una página vacía.
- Hero: imagen eager con `fetchpriority="high"`; en móvil vertical se sirve un recorte dedicado.
- Secciones bajo el pliegue con `content-visibility: auto` (+ `contain-intrinsic-size` medido): no se
  pintan ni cargan sus imágenes `lazy` hasta acercarse a la pantalla.
- La imagen siguiente de Servicios / Proyectos se prepara oculta cuando la sección ya está en pantalla.

## SEO

Para URLs absolutas (canonical y `og:url` por página, `og:image`, `sitemap.xml` con todas las páginas,
JSON-LD de `Organization`) define el dominio de producción antes del build, p. ej.
`SITE_URL=https://www.ejemplo.es npm run build` (o en `.env`). Las canonical van sin barra final
(`/proyectos`); si el hosting redirige a `/proyectos/`, conviene alinear ambos.
Sin `SITE_URL` solo se genera un `robots.txt` básico y la imagen social relativa.
No se ha añadido dirección, teléfono, horario ni valoraciones: no hay datos verificados.
