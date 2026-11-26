import { company } from '@/config/company';
import { absoluteUrl, DEFAULT_OG_IMAGE, type PageMeta } from '@/config/seo';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON seguro para <script type="application/ld+json"> (evita fechar a tag). */
const safeJson = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');

/**
 * Gera as tags <head> de uma página. Usado na pré-renderização estática,
 * garantindo que os metadados existam no HTML inicial (sem depender de JS).
 */
export function renderHead(meta: PageMeta): string {
  const canonical = absoluteUrl(meta.path);
  const image = absoluteUrl(meta.image ?? DEFAULT_OG_IMAGE);
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex
      ? `<meta name="robots" content="noindex, nofollow" />`
      : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
  ];
  if (!meta.noindex) {
    tags.push(
      `<link rel="canonical" href="${canonical}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:locale" content="pt_BR" />`,
      `<meta property="og:site_name" content="${esc(company.name)}" />`,
      `<meta property="og:title" content="${esc(meta.title)}" />`,
      `<meta property="og:description" content="${esc(meta.description)}" />`,
      `<meta property="og:url" content="${canonical}" />`,
      `<meta property="og:image" content="${image}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${esc(company.name)} — ${esc(company.slogan)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${esc(meta.title)}" />`,
      `<meta name="twitter:description" content="${esc(meta.description)}" />`,
      `<meta name="twitter:image" content="${image}" />`,
      `<meta name="geo.region" content="BR-SP" />`,
      `<meta name="geo.placename" content="${esc(company.region.primaryCity)}" />`,
    );
    for (const ld of meta.jsonLd ?? []) {
      tags.push(`<script type="application/ld+json">${safeJson(ld)}</script>`);
    }
  }
  return tags.join('\n    ');
}
