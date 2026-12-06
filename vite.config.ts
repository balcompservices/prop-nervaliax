import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * `vite preview` only maps "/proyectos/" (with slash) to dist/proyectos/index.html
 * and answers "/proyectos" with the home page. Static hosts resolve both, so the
 * preview does too; unknown URLs get the 404 page.
 */
function staticPages(): Plugin {
  return {
    name: 'static-pages',
    configurePreviewServer(server) {
      const dist = path.resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((req, _res, next) => {
        const [pathname, query = ''] = (req.url ?? '/').split('?');
        if (path.extname(pathname)) return next();
        const page = path.join(dist, decodeURI(pathname), 'index.html');
        if (existsSync(page)) {
          req.url = `${pathname.replace(/\/?$/, '/')}index.html${query ? `?${query}` : ''}`;
        } else if (existsSync(path.join(dist, '404.html'))) {
          req.url = '/404.html';
        }
        next();
      });
    },
  };
}

/**
 * Build-time SEO. Everything that needs an absolute URL (absolute og:image and
 * JSON-LD here; canonical, og:url and sitemap.xml per page in
 * scripts/prerender.mjs) is only produced when the production domain is
 * configured in SITE_URL — never guessed.
 */
function seo(siteUrl: string | undefined): Plugin {
  const base = siteUrl ? `${siteUrl.replace(/\/+$/, '')}/` : null;
  let ssr = false;

  return {
    name: 'site-seo',
    apply: 'build',
    configResolved(config) {
      ssr = Boolean(config.build.ssr);
    },
    transformIndexHtml(html) {
      if (!base) return html;
      const organization = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Nervaliax Reformas e Instalaciones',
        url: base,
        logo: `${base}logo.png`,
        image: `${base}og-image.jpg`,
        description:
          'Reformas integrales, baños, cocinas, electricidad y fontanería con rigor, diseño y funcionalidad.',
      };
      return html
        .replace('content="/og-image.jpg"', `content="${base}og-image.jpg"`)
        .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(organization)}</script>
  </head>`);
    },
    generateBundle() {
      if (ssr) return;
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n${base ? `\nSitemap: ${base}sitemap.xml\n` : ''}`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), seo(env.SITE_URL), staticPages()],
    // Read by scripts/prerender.mjs to link each page's own JS / CSS chunk in its HTML.
    build: { manifest: true },
  };
});
