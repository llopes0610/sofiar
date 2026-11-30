/**
 * Gera a foto de perfil e as capas de destaques do Instagram da Sofiar
 * em marketing/instagram/, a partir da mesma geometria da logo.
 *
 * Uso: node scripts/generate-instagram-assets.mjs  (Node 22.18+)
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import opentype from 'opentype.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Wrench, AirVent, Sparkles, CircleHelp, Globe, MessageCircle } from 'lucide-react';
import { BRAND_COLORS as C, PALETTES, symbolMarkup } from '../src/assets/brand/mark.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'marketing/instagram');
mkdirSync(out, { recursive: true });

const buf = readFileSync(resolve(root, 'node_modules/@fontsource/manrope/files/manrope-latin-800-normal.woff'));
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

function textPath(text, cx, y, size, tracking = 0) {
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  const widths = glyphs.map((g) => g.advanceWidth * scale + tracking * size);
  const total = widths.reduce((a, b) => a + b, 0) - tracking * size;
  let x = cx - total / 2;
  const n = (v) => (Math.round(v * 100) / 100).toString();
  let d = '';
  glyphs.forEach((g, i) => {
    for (const c of g.getPath(x, y, size, { hinting: false }).commands) {
      if (c.type === 'M' || c.type === 'L') d += `${c.type}${n(c.x)} ${n(c.y)}`;
      else if (c.type === 'Q') d += `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
      else if (c.type === 'C') d += `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
      else if (c.type === 'Z') d += 'Z';
    }
    x += widths[i];
  });
  return d;
}

const symbol = (x, y, size, palette = PALETTES.dark) =>
  `<g transform="translate(${x} ${y}) scale(${size / 64})">${symbolMarkup(palette)}</g>`;

const bg = (w, h) =>
  `<defs><radialGradient id="g" cx="0.3" cy="0.2" r="0.9"><stop offset="0" stop-color="#0C2747"/><stop offset="1" stop-color="${C.navy}"/></radialGradient></defs>` +
  `<rect width="${w}" height="${h}" fill="url(#g)"/>`;

// 1) Foto de perfil — só o símbolo (legível em 110 px, recorte circular seguro)
const profile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080">${bg(1080, 1080)}${symbol(250, 236, 580)}</svg>`;

// 2) Foto de perfil — símbolo + nome
const profileName =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080">${bg(1080, 1080)}${symbol(330, 190, 420)}` +
  `<path d="${textPath('SOFIAR', 540, 770, 150, 0.04)}" fill="${C.white}"/>` +
  `<path d="${textPath('REFRIGERAÇÃO', 540, 845, 46, 0.3)}" fill="${C.sky}"/></svg>`;

// 3) Capas de destaques (1080x1920, ícone dentro da área circular central)
const icon = (Icon) =>
  renderToStaticMarkup(createElement(Icon, { size: 24, color: C.white, strokeWidth: 1.6 }))
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '');

const whatsapp =
  '<path fill="#FFFFFF" stroke="none" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.23 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z"/>';

const covers = [
  ['01-orcamento', whatsapp],
  ['02-servicos', icon(Wrench)],
  ['03-trabalhos', icon(AirVent)],
  ['04-resultados', icon(Sparkles)],
  ['05-duvidas', icon(CircleHelp)],
  ['06-site', icon(Globe)],
  ['07-contato', icon(MessageCircle)],
];

const cover = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${bg(1080, 1920)}` +
  `<circle cx="540" cy="960" r="330" fill="none" stroke="${C.sky}" stroke-opacity="0.35" stroke-width="6"/>` +
  `<g transform="translate(540 960) scale(17) translate(-12 -12)" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

const jobs = [
  sharp(Buffer.from(profile)).png().toFile(resolve(out, 'perfil-simbolo.png')),
  sharp(Buffer.from(profileName)).png().toFile(resolve(out, 'perfil-simbolo-nome.png')),
  ...covers.map(([name, inner]) => sharp(Buffer.from(cover(inner))).png().toFile(resolve(out, `destaque-${name}.png`))),
];
await Promise.all(jobs);
console.log('Arquivos gerados em marketing/instagram');
