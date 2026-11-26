/**
 * Gera os arquivos de marca (SVG vetorizados + PNG) em public/brand.
 *
 * - O texto é convertido em curvas (outlines) com a fonte Manrope, para que os
 *   SVG renderizem igual em qualquer computador, gráfica ou bordadeira.
 * - A geometria do símbolo vem de src/assets/brand/mark.ts (fonte única).
 *
 * Uso: npm run brand:assets   (requer Node 22.6+ por causa do import de .ts)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { BRAND_COLORS as C, PALETTES, symbolMarkup, SYMBOL_SIZE } from '../src/assets/brand/mark.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'public/brand');
mkdirSync(out, { recursive: true });

const fontFile = (w) => resolve(root, `node_modules/@fontsource/manrope/files/manrope-latin-${w}-normal.woff`);
const loadFont = (w) => {
  const buf = readFileSync(fontFile(w));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const F800 = loadFont(800);
const F700 = loadFont(700);
const F600 = loadFont(600);

/** Serializa comandos do opentype manualmente (o toPathData da v2 gera NaN em alguns glifos). */
function commandsToD(commands) {
  const n = (v) => (Math.round(v * 100) / 100).toString();
  return commands
    .map((c) => {
      switch (c.type) {
        case 'M':
        case 'L':
          return `${c.type}${n(c.x)} ${n(c.y)}`;
        case 'Q':
          return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case 'C':
          return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        case 'Z':
          return 'Z';
        default:
          return '';
      }
    })
    .join('');
}

/** Converte texto em path SVG com espaçamento entre letras (tracking, em "em"). */
function textPath(font, text, x, y, size, tracking = 0) {
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  let cursor = x;
  const ds = [];
  glyphs.forEach((g, i) => {
    const p = g.getPath(cursor, y, size, { hinting: false });
    ds.push(commandsToD(p.commands));
    let adv = g.advanceWidth * scale;
    if (i < glyphs.length - 1) adv += font.getKerningValue(g, glyphs[i + 1]) * scale;
    cursor += adv + (i < glyphs.length - 1 ? tracking * size : 0);
  });
  return { d: ds.join(''), width: cursor - x };
}
const measure = (font, text, size, tracking = 0) => textPath(font, text, 0, 0, size, tracking).width;

const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${round(w)} ${round(h)}" width="${round(w)}" height="${round(h)}">` +
  (bg ? `<rect width="100%" height="100%" fill="${bg}"/>` : '') +
  body +
  `</svg>`;
const round = (n) => Math.round(n * 100) / 100;
const symbolAt = (x, y, size, palette) =>
  `<g transform="translate(${round(x)} ${round(y)}) scale(${round(size / SYMBOL_SIZE)})">${symbolMarkup(palette)}</g>`;

const NAME = 'Sofiar';
const SUB = 'REFRIGERAÇÃO';
const TAG = 'CONFORTO TÉRMICO EM BOAS MÃOS';

const themes = {
  light: { palette: PALETTES.light, name: C.navy, sub: C.brand, tag: C.text, bg: null },
  dark: { palette: PALETTES.dark, name: C.white, sub: C.sky, tag: '#B9C7D8', bg: C.navy },
  mono: { palette: PALETTES.mono, name: C.navy, sub: C.navy, tag: C.navy, bg: null },
  monoWhite: { palette: PALETTES.monoWhite, name: C.white, sub: C.white, tag: C.white, bg: null },
};

/** Logo horizontal: símbolo à esquerda, nome à direita. */
function horizontal(theme, { pad = 8, withBg = false } = {}) {
  const t = themes[theme];
  const sym = 64;
  const gap = 14;
  const nameSize = 36;
  const subSize = 11.2;
  const subTrack = 0.26;
  const nameW = measure(F800, NAME, nameSize, -0.02);
  const subW = measure(F700, SUB, subSize, subTrack);
  const textX = pad + sym + gap;
  const width = textX + Math.max(nameW, subW) + pad;
  const height = sym + pad * 2;
  const name = textPath(F800, NAME, textX, pad + 35, nameSize, -0.02);
  const sub = textPath(F700, SUB, textX + 1, pad + 53, subSize, subTrack);
  const body =
    symbolAt(pad, pad, sym, t.palette) +
    `<path d="${name.d}" fill="${t.name}"/>` +
    `<path d="${sub.d}" fill="${t.sub}"/>`;
  return svg(width, height, body, withBg ? t.bg : null);
}

/** Logo principal (vertical/empilhada) com slogan. */
function stacked(theme, { pad = 24, withBg = false, tagline = true } = {}) {
  const t = themes[theme];
  const sym = 112;
  const nameSize = 64;
  const subSize = 18;
  const subTrack = 0.3;
  const tagSize = 10.5;
  const tagTrack = 0.22;
  const nameW = measure(F800, NAME, nameSize, -0.025);
  const subW = measure(F700, SUB, subSize, subTrack);
  const tagW = tagline ? measure(F600, TAG, tagSize, tagTrack) : 0;
  const width = Math.max(nameW, subW, tagW, sym) + pad * 2;
  const cx = width / 2;
  let y = pad;
  let body = symbolAt(cx - sym / 2, y, sym, t.palette);
  y += sym + 2 + nameSize * 0.78;
  body += `<path d="${textPath(F800, NAME, cx - nameW / 2, y, nameSize, -0.025).d}" fill="${t.name}"/>`;
  y += 14 + subSize * 0.75;
  body += `<path d="${textPath(F700, SUB, cx - subW / 2, y, subSize, subTrack).d}" fill="${t.sub}"/>`;
  if (tagline) {
    y += 18 + tagSize * 0.75;
    body += `<path d="${textPath(F600, TAG, cx - tagW / 2, y, tagSize, tagTrack).d}" fill="${t.tag}"/>`;
  }
  y += pad;
  return svg(width, y, body, withBg ? t.bg : null);
}

function symbolOnly(theme) {
  return svg(64, 64, symbolMarkup(themes[theme].palette));
}

/** Favicon: símbolo em quadrado arredondado azul-marinho (legível em 16 px). */
function favicon() {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<rect width="64" height="64" rx="14" fill="${C.navy}"/>` +
    `<g transform="translate(5.5 4) scale(0.83)">${symbolMarkup(PALETTES.dark)}</g>` +
    `</svg>`
  );
}

function ogImage() {
  const W = 1200;
  const H = 630;
  const head1 = 'Instalação, manutenção e';
  const head2 = 'higienização de ar-condicionado';
  const h1 = textPath(F800, head1, 80, 330, 54, -0.02);
  const h2 = textPath(F800, head2, 80, 398, 54, -0.02);
  const area = textPath(F700, 'PRAIA GRANDE E REGIÃO  ·  (13) 99653-4120', 80, 520, 22, 0.12);
  const logoName = textPath(F800, NAME, 176, 176, 56, -0.02);
  const logoSub = textPath(F700, SUB, 178, 206, 17, 0.26);
  const waves = [0, 1, 2, 3]
    .map(
      (i) =>
        `<path d="M${640 + i * 30} 660 C ${800 + i * 20} ${520 - i * 30}, ${940 + i * 10} ${640 - i * 40}, 1260 ${360 - i * 50}" fill="none" stroke="${i % 2 ? C.brand : C.sky}" stroke-opacity="${0.18 + i * 0.06}" stroke-width="3" stroke-linecap="round"/>`,
    )
    .join('');
  const body =
    `<rect width="${W}" height="${H}" fill="${C.navy}"/>` +
    waves +
    symbolAt(80, 104, 84, PALETTES.dark) +
    `<path d="${logoName.d}" fill="${C.white}"/>` +
    `<path d="${logoSub.d}" fill="${C.sky}"/>` +
    `<path d="${h1.d}" fill="${C.white}"/>` +
    `<path d="${h2.d}" fill="${C.white}"/>` +
    `<rect x="80" y="456" width="64" height="4" rx="2" fill="${C.sky}"/>` +
    `<path d="${area.d}" fill="#B9C7D8"/>`;
  return svg(W, H, body);
}

const files = {
  'symbol.svg': symbolOnly('light'),
  'symbol-dark.svg': symbolOnly('dark'),
  'symbol-mono.svg': symbolOnly('mono'),
  'symbol-mono-white.svg': symbolOnly('monoWhite'),
  'logo-principal.svg': stacked('light'),
  'logo-principal-dark.svg': stacked('dark', { withBg: true }),
  'logo-horizontal.svg': horizontal('light'),
  'logo-horizontal-dark.svg': horizontal('dark', { withBg: true }),
  'logo-horizontal-dark-transparent.svg': horizontal('dark'),
  'logo-mono.svg': stacked('mono'),
  'logo-mono-horizontal.svg': horizontal('mono'),
  'logo-mono-white.svg': stacked('monoWhite'),
  'favicon.svg': favicon(),
};

for (const [name, content] of Object.entries(files)) {
  writeFileSync(resolve(out, name), content);
}
writeFileSync(resolve(root, 'public/favicon.svg'), files['favicon.svg']);

const png = (svgStr, file, width) =>
  sharp(Buffer.from(svgStr), { density: 300 }).resize({ width }).png({ compressionLevel: 9 }).toFile(file);

await Promise.all([
  png(files['favicon.svg'], resolve(root, 'public/apple-touch-icon.png'), 180),
  png(files['favicon.svg'], resolve(out, 'icon-192.png'), 192),
  png(files['favicon.svg'], resolve(out, 'icon-512.png'), 512),
  png(files['favicon.svg'], resolve(root, 'public/favicon-32.png'), 32),
  // Versão raster usada no PDF da ordem de serviço (evita depender de SVG no canvas do iOS).
  png(files['logo-horizontal.svg'], resolve(out, 'logo-horizontal.png'), 720),
  png(files['logo-principal.svg'], resolve(out, 'logo-principal.png'), 1000),
  png(files['logo-principal-dark.svg'], resolve(out, 'logo-principal-dark.png'), 1000),
  png(files['symbol.svg'], resolve(out, 'symbol.png'), 512),
  sharp(Buffer.from(ogImage())).resize(1200, 630).png({ compressionLevel: 9 }).toFile(resolve(root, 'public/images/og-sofiar.png')),
]);

writeFileSync(
  resolve(root, 'public/site.webmanifest'),
  JSON.stringify(
    {
      name: 'Sofiar Refrigeração',
      short_name: 'Sofiar',
      icons: [
        { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: C.navy,
      background_color: C.white,
      display: 'standalone',
      start_url: '/',
    },
    null,
    2,
  ),
);

console.log('Arquivos de marca gerados em public/brand');
