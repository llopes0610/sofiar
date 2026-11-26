/**
 * Pré-renderização estática (SSG) das páginas públicas.
 *
 * 1. `vite build` gera o bundle do cliente em dist/
 * 2. `vite build --ssr src/entry-server.tsx` gera o renderizador em dist-ssr/
 * 3. Este script renderiza cada rota pública em HTML completo (conteúdo + metadados
 *    + JSON-LD), gera sitemap.xml, robots.txt e o shell da rota interna /os.
 *
 * O conteúdo estratégico de SEO fica disponível no HTML inicial, sem depender de JS.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const ssrEntry = resolve(root, 'dist-ssr/entry-server.js');

const { render, prerenderRoutes, renderHead, pages, company } = await import(pathToFileURL(ssrEntry).href);

let template = readFileSync(resolve(dist, 'index.html'), 'utf8');

// Preload da fonte principal (Manrope variável, subconjunto latino) para evitar troca tardia de fonte.
const fontFile = readdirSync(resolve(dist, 'assets')).find((f) => /^manrope-latin-wght-normal.*\.woff2$/.test(f));
if (fontFile) {
  template = template.replace(
    '<!--app-head-->',
    `<link rel="preload" href="/assets/${fontFile}" as="font" type="font/woff2" crossorigin />\n    <!--app-head-->`,
  );
}

const write = (file, html) => {
  const target = resolve(dist, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
};

for (const route of prerenderRoutes) {
  const appHtml = render(route.url);
  const html = template.replace('<!--app-head-->', renderHead(route.meta)).replace('<!--app-html-->', appHtml);
  write(route.file, html);
  console.log(`  ✓ ${route.url.padEnd(28)} → dist/${route.file}`);
}

// Shell da ferramenta interna (renderizada apenas no cliente, sem indexação).
write('os.html', template.replace('<!--app-head-->', renderHead(pages.serviceOrder)).replace('<!--app-html-->', ''));
console.log(`  ✓ /os (shell, noindex)            → dist/os.html`);

// sitemap.xml — somente páginas públicas indexáveis (a rota /os nunca entra).
const today = new Date().toISOString().slice(0, 10);
const urls = Object.values(pages)
  .filter((p) => p.sitemap && !p.noindex)
  .map(
    (p) =>
      `  <url>\n    <loc>${company.siteUrl}${p.path === '/' ? '/' : p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`,
  );
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

write(
  'robots.txt',
  // A rota interna não é listada aqui de propósito: robots.txt é público e não protege nada.
  // A desindexação de /os é feita por <meta name="robots"> e pelo cabeçalho X-Robots-Tag (vercel.json).
  `User-agent: *\nAllow: /\n\nSitemap: ${company.siteUrl}/sitemap.xml\n`,
);

rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true });
console.log('Pré-renderização concluída.');
