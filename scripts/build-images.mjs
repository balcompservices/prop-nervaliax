/**
 * Image pipeline: turns the high-quality originals in src/assets/images/
 * (never modified) into responsive AVIF + WebP derivatives in
 * src/assets/optimized/, plus a manifest the app reads through
 * src/lib/images.ts.
 *
 * - AVIF (q60) is the primary format: 15–30% smaller than WebP at the same
 *   visual quality on these photos (wood grain and marble checked at 1:1).
 * - WebP (q80) is the fallback for browsers without AVIF; every browser the
 *   site targets supports it, so no JPEG copies are generated.
 * - Widths are chosen from the size each image is actually rendered at
 *   (object-fit: cover included) and are never larger than the source.
 * - Derivatives are only regenerated when the source is newer.
 *
 *   npm run images
 */
import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const srcDir = path.join(root, 'src/assets/images');
const outDir = path.join(root, 'src/assets/optimized');
const publicDir = path.join(root, 'public');

const AVIF = { quality: 60, effort: 5 };
const WEBP = { quality: 80, effort: 5 };

/**
 * slug → source and the widths the layout needs.
 * `crop` (in source px) produces an art-directed version.
 */
const IMAGES = [
  // Hero — LCP image. Desktop uses the full frame; portrait phones get a crop
  // around the kitchen island with the same native pixels (≈ half the bytes).
  { slug: 'hero', src: 'Hero/Hero_BG.png', widths: [1024, 1280, 1672] },
  { slug: 'hero-movil', src: 'Hero/Hero_BG.png', crop: { left: 455, top: 0, width: 762, height: 941 }, widths: [600, 762] },

  // Hero "Proyectos destacados" cards: 400 × 150 at desktop (800 px at 2×), ≈2.2:1 on
  // phones. Only a horizontal band of each photo is ever visible, so the band is
  // cropped here (`band`: aspect + vertical focal point) instead of shipping the
  // whole frame. Each photo is the first one of a project (same file, see Projects/).
  { slug: 'destacado-cocina', src: 'Hero/Hero_Project_1_Cocina.png', band: { aspect: 2.2, focusY: 0.55 }, widths: [480, 640, 800] },
  { slug: 'destacado-bano', src: 'Hero/Hero_Project_2_Lavabo.png', band: { aspect: 2.2, focusY: 0.5 }, widths: [480, 640, 800] },
  { slug: 'destacado-salon', src: 'Hero/Hero_Project_3_Reforma_Integral.png', band: { aspect: 2.2, focusY: 0.5 }, widths: [480, 640, 800] },

  // Services: 964 × 900 picture, covered by 16:9 photos → ≈1600 px wide on desktop.
  { slug: 'servicio-reformas-integrales', src: 'Services/Services_Reformas_Integrales.png', widths: [768, 1280, 1672] },
  { slug: 'servicio-banos', src: 'Services/Services_Bathroom.png', widths: [768, 1280, 1672] },
  { slug: 'servicio-cocina', src: 'Services/Services_Kitchen.png', widths: [768, 1280, 1672] },
  { slug: 'servicio-electricidad', src: 'Services/Services_Electricidad.png', widths: [768, 1280, 1672] },
  { slug: 'servicio-fontaneria', src: 'Services/Services_Fontaneria.png', widths: [768, 1280, 1671] },

  // Projects: two photographs each (Projects/Project_N/Project_N_1 and _2). The
  // first is the project's main image (cards, featured background, page header);
  // both are shown on the project page. Small variants for the cards, full width
  // for the background.
  { slug: 'proyecto-instalacion-electrica-1', src: 'Projects/Project_1/Project_1_1.png', widths: [480, 768, 1280, 1672] },
  { slug: 'proyecto-instalacion-electrica-2', src: 'Projects/Project_1/Project_1_2.png', widths: [480, 768, 1280, 1671] },
  { slug: 'proyecto-cocina-moderna-1', src: 'Projects/Project_2/Project_2_1.png', widths: [480, 768, 1280, 1672] },
  { slug: 'proyecto-cocina-moderna-2', src: 'Projects/Project_2/Project_2_2.png', widths: [480, 768, 1280, 1671] },
  { slug: 'proyecto-bano-minimalista-1', src: 'Projects/Project_3/Project_3_1.png', widths: [480, 768, 1199] },
  { slug: 'proyecto-bano-minimalista-2', src: 'Projects/Project_3/Project_3_2.png', widths: [480, 768, 1199] },
  { slug: 'proyecto-salon-diafano-1', src: 'Projects/Project_4/Project_4_1.png', widths: [480, 768, 1280, 1672] },
  { slug: 'proyecto-salon-diafano-2', src: 'Projects/Project_4/Project_4_2.png', widths: [480, 768, 1280, 1672] },

  // Nosotros: home section (964 × 900 area) and the Nosotros page header.
  { slug: 'nosotros', src: 'AboutUs/AboutUs.png', widths: [768, 1280, 1672] },

  // Contact: 1025 × 900 picture area (portrait photo, width-constrained).
  { slug: 'contacto', src: 'Contact/Contact_BG.png', widths: [768, 1083] },
];

const kB = (bytes) => `${(bytes / 1024).toFixed(0)}kB`;

async function isFresh(target, sourceMtime) {
  try {
    return (await stat(target)).mtimeMs >= sourceMtime;
  } catch {
    return false;
  }
}

await mkdir(outDir, { recursive: true });

const manifest = {};
// The logo variants are written further down on every run.
const LOGO_WIDTHS = [180, 360, 540];
const expected = new Set(['manifest.json', ...LOGO_WIDTHS.map((w) => `logo-${w}.webp`)]);
let written = 0;

for (const image of IMAGES) {
  const file = path.join(srcDir, image.src);
  const sourceMtime = (await stat(file)).mtimeMs;
  const meta = await sharp(file).metadata();
  if (image.band) {
    const height = Math.round(meta.width / image.band.aspect);
    const top = Math.round(Math.min(Math.max(meta.height * image.band.focusY - height / 2, 0), meta.height - height));
    image.crop = { left: 0, top, width: meta.width, height };
  }
  const base = image.crop ?? { width: meta.width, height: meta.height };
  const widths = image.widths.filter((w) => w <= base.width);
  const largest = Math.max(...widths);

  manifest[image.slug] = {
    widths,
    width: largest,
    height: Math.round((base.height * largest) / base.width),
  };

  for (const width of widths) {
    for (const [format, options] of [
      ['avif', AVIF],
      ['webp', WEBP],
    ]) {
      const name = `${image.slug}-${width}.${format}`;
      expected.add(name);
      const target = path.join(outDir, name);
      if (await isFresh(target, sourceMtime)) continue;
      let pipeline = sharp(file);
      if (image.crop) pipeline = pipeline.extract(image.crop);
      const info = await pipeline.resize({ width, withoutEnlargement: true })[format](options).toFile(target);
      written++;
      console.log(`write ${name.padEnd(42)} ${info.width}x${info.height} ${kB(info.size)}`);
    }
  }
}

// Remove derivatives that no longer belong to any image.
for (const name of await readdir(outDir)) {
  if (!expected.has(name)) {
    await unlink(path.join(outDir, name));
    console.log(`remove ${name}`);
  }
}

// ---------------------------------------------------------------- Logo ---
// The artwork (Logo/Logo.png) is dark grey and orange on transparent. The site
// is dark, so it uses the reversed version, as usual for a logo on dark
// backgrounds: the dark grey becomes white and the orange stays. Trimmed,
// lossless WebP at 1× / 2× / 3× of the header size (no photo compression on
// flat artwork). The original colours are kept for the light uses (logo.png).
const logoSource = path.join(srcDir, 'Logo/Logo.png');
const logoTrimmed = await sharp(logoSource).trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
const logoRatio = logoTrimmed.info.height / logoTrimmed.info.width;

async function reversedLogo(input) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    // Neutral dark pixels (the grey letters and mark), not the saturated orange.
    if (max - min < 48 && max < 150) {
      data[i] = 248;
      data[i + 1] = 249;
      data[i + 2] = 250;
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}
const logoLight = await reversedLogo(logoTrimmed.data);

manifest.logo = { widths: [], width: 0, height: 0 };
for (const width of LOGO_WIDTHS) {
  const name = `logo-${width}.webp`;
  const info = await sharp(logoLight).resize({ width }).webp({ lossless: true, effort: 6 }).toFile(path.join(outDir, name));
  manifest.logo.widths.push(width);
  manifest.logo.width = width;
  manifest.logo.height = info.height;
}
console.log(`logo  trimmed ${logoTrimmed.info.width}x${logoTrimmed.info.height} (ratio ${logoRatio.toFixed(3)}), reversed for dark backgrounds`);

await writeFile(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

// ------------------------------------------------------- Public assets ---
// Square brand mark (left part of the logo) for favicons, reversed on the site colour.
const markSize = logoTrimmed.info.height;
const mark = await sharp(logoLight).extract({ left: 0, top: 0, width: markSize, height: markSize }).toBuffer();
const icon = async (size) =>
  sharp({ create: { width: size, height: size, channels: 4, background: '#141923' } }).composite([
    { input: await sharp(mark).resize(Math.round(size * 0.74)).toBuffer(), gravity: 'center' },
  ]);
await (await icon(64)).png().toFile(path.join(publicDir, 'favicon.png'));
await (await icon(180)).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));

// Logo for structured data (needs a stable, absolute-able URL): original colours on white.
await sharp(logoTrimmed.data)
  .resize({ width: 600 })
  .flatten({ background: '#ffffff' })
  .extend({ top: 48, bottom: 48, left: 48, right: 48, background: '#ffffff' })
  .png()
  .toFile(path.join(publicDir, 'logo.png'));

// Social sharing image (1200 × 630): hero photo, left shade, reversed logo.
const ogLogo = await sharp(logoLight).resize({ width: 420 }).toBuffer();
const shade = Buffer.from(
  `<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0.7"/><stop offset="0.55" stop-color="#000" stop-opacity="0.3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`,
);
const og = await sharp(path.join(srcDir, 'Hero/Hero_BG.png'))
  .resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' })
  .composite([
    { input: shade, top: 0, left: 0 },
    { input: ogLogo, top: 72, left: 72 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(publicDir, 'og-image.jpg'));
console.log(`public favicon.png, apple-touch-icon.png, logo.png, og-image.jpg (${kB(og.size)})`);

console.log(written ? `${written} derivatives written` : 'derivatives up to date');
