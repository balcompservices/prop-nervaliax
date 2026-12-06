/**
 * Writes every page as its own HTML file (dist/index.html, dist/proyectos/index.html,
 * dist/proyectos/<id>/index.html, …, plus dist/404.html), so content, title and
 * description are in the HTML before JavaScript runs and any static host can
 * serve the URLs directly. The client then hydrates the page (src/main.tsx).
 *
 * Runs after `vite build` and `vite build --ssr src/entry-server.tsx`.
 * URL-based tags (canonical, og:url, sitemap.xml) are only written when the
 * production domain is configured in SITE_URL — never guessed.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const env = loadEnv('production', root, '');
const base = env.SITE_URL ? env.SITE_URL.replace(/\/+$/, '') : null;

const { render, meta, pageSource, STATIC_PATHS } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
let template = await readFile(path.join(dist, 'index.html'), 'utf8');

// Every page except the home page has its own chunk (src/pages/lazy.ts). Its JS
// is preloaded and its CSS linked in that page's HTML, so it is styled from
// the first paint and hydrates without waiting for a second request.
const manifestPath = path.join(dist, '.vite', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
function pageAssets(source) {
  const js = new Set();
  const css = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || js.has(chunk.file)) return;
    js.add(chunk.file);
    chunk.css?.forEach((file) => css.add(file));
    chunk.imports?.forEach(visit);
  };
  if (source) visit(source);
  return { js: [...js], css: [...css] };
}

// Preload the display face (Plus Jakarta Sans, latin subset): it sets titles,
// navigation and labels, so the CSS-driven entrances play in the right font
// instead of swapping mid-animation. Body text (Inter) is left to CSS.
const assets = await readdir(path.join(dist, 'assets'));
const displayFont = assets.find((name) => /^plus-jakarta-sans-latin-wght-normal-.*\.woff2$/.test(name));
if (displayFont) {
  template = template.replace(
    '</head>',
    `  <link rel="preload" href="/assets/${displayFont}" as="font" type="font/woff2" crossorigin />
  </head>`,
  );
}
// Every page is usable from its prerendered HTML (links, anchors, form markup),
// so the app bundle only hydrates it: let images and fonts above the fold go first.
template = template.replace('<script type="module" crossorigin', '<script type="module" fetchpriority="low" crossorigin');

const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error('prerender: <div id="root"></div> not found in dist/index.html');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function page(url, { indexable = true } = {}) {
  const { title, description } = meta(url);
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escape(description)}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${escape(title)}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${escape(description)}$2`);
  const head = [];
  const assets = pageAssets(pageSource(url));
  assets.css.forEach((file) => head.push(`<link rel="stylesheet" crossorigin href="/${file}" />`));
  assets.js.forEach((file) => head.push(`<link rel="modulepreload" crossorigin href="/${file}" />`));
  if (!indexable) head.push('<meta name="robots" content="noindex" />');
  if (base && indexable) {
    const href = `${base}${url === '/' ? '/' : `${url}`}`;
    head.push(`<link rel="canonical" href="${href}" />`, `<meta property="og:url" content="${href}" />`);
  }
  if (head.length) html = html.replace('</head>', `  ${head.join('\n    ')}\n  </head>`);
  return html.replace(marker, `<div id="root">${await render(url)}</div>`);
}

const written = [];
for (const url of STATIC_PATHS) {
  const file = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url.slice(1), 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  const html = await page(url);
  await writeFile(file, html);
  written.push(`${url} (${(Buffer.byteLength(html) / 1024).toFixed(1)} kB)`);
}

// Served by most static hosts for unknown URLs.
await writeFile(path.join(dist, '404.html'), await page('/404', { indexable: false }));

if (base) {
  const urls = STATIC_PATHS.map((url) => `  <url><loc>${base}${url === '/' ? '/' : url}</loc></url>`).join('\n');
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}

await rm(ssrDir, { recursive: true, force: true });
// The manifest is only a build input: keep it out of the published files.
await rm(path.join(dist, '.vite'), { recursive: true, force: true });
console.log(`prerendered ${written.length} pages + 404.html${base ? ' + sitemap.xml' : ''}:\n  ${written.join('\n  ')}`);
