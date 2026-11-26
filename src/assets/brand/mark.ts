/**
 * Geometria do símbolo Sofiar Refrigeração.
 *
 * Fonte única de verdade para o logotipo: usada pelo componente React
 * (<Logo />) e pelo script que gera os arquivos SVG/PNG em public/brand.
 *
 * Conceito: um telhado minimalista (abrigo, confiança, residências e empresas)
 * protege um floco de neve (climatização), apoiado por duas linhas de fluxo de ar
 * (conforto térmico e movimento). Traços com terminações arredondadas, sem
 * sombras, sem 3D e sem degradês — funciona em 16 px e em uniformes.
 */

export const BRAND_COLORS = {
  navy: '#071B33',
  brand: '#0077CC',
  sky: '#00B8F0',
  white: '#FFFFFF',
  mist: '#F1F5F9',
  text: '#475569',
  whatsapp: '#25D366',
} as const;

export const SYMBOL_VIEWBOX = '0 0 64 64';
export const SYMBOL_SIZE = 64;

/** Telhado em "V" invertido. */
export const ROOF_PATH = 'M9 27.5 L32 9 L55 27.5';

/** Linhas de fluxo de ar. */
export const WAVE_TOP_PATH = 'M7 44.5 C14.5 38.5 21.5 38.5 29 43.5 S44.5 49.5 57 40.5';
export const WAVE_BOTTOM_PATH = 'M7 53 C14.5 47 21.5 47 29 52 S44.5 58 57 49';

export const ROOF_STROKE = 4.6;
export const WAVE_STROKE = 4.2;
export const FLAKE_STROKE = 2.3;

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Floco de neve de 6 braços, cada um com um par de ramos em "V".
 */
export function snowflakePath(cx = 32, cy = 29.5, r = 9.2): string {
  const parts: string[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 2;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r;
    parts.push(`M${round(cx - dx)} ${round(cy - dy)} L${round(cx + dx)} ${round(cy + dy)}`);
  }
  const branchAt = r * 0.56;
  const branchLen = r * 0.33;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 2;
    const bx = cx + Math.cos(a) * branchAt;
    const by = cy + Math.sin(a) * branchAt;
    for (const side of [-1, 1]) {
      const ba = a + side * (Math.PI / 4) * 1.0;
      const ex = bx + Math.cos(ba) * branchLen;
      const ey = by + Math.sin(ba) * branchLen;
      parts.push(`M${round(bx)} ${round(by)} L${round(ex)} ${round(ey)}`);
    }
  }
  return parts.join(' ');
}

export type MarkPalette = {
  roof: string;
  flake: string;
  waveTop: string;
  waveBottom: string;
};

export const PALETTES = {
  /** Fundo claro (padrão). */
  light: { roof: BRAND_COLORS.navy, flake: BRAND_COLORS.brand, waveTop: BRAND_COLORS.sky, waveBottom: BRAND_COLORS.brand },
  /** Fundo escuro. */
  dark: { roof: BRAND_COLORS.white, flake: BRAND_COLORS.sky, waveTop: BRAND_COLORS.sky, waveBottom: BRAND_COLORS.brand },
  /** Monocromática (bordado, carimbo, impressão a uma cor). */
  mono: { roof: BRAND_COLORS.navy, flake: BRAND_COLORS.navy, waveTop: BRAND_COLORS.navy, waveBottom: BRAND_COLORS.navy },
  /** Monocromática branca. */
  monoWhite: { roof: BRAND_COLORS.white, flake: BRAND_COLORS.white, waveTop: BRAND_COLORS.white, waveBottom: BRAND_COLORS.white },
} satisfies Record<string, MarkPalette>;

/** Retorna os elementos SVG do símbolo (sem a tag <svg>). */
export function symbolMarkup(p: MarkPalette): string {
  return [
    `<path d="${ROOF_PATH}" fill="none" stroke="${p.roof}" stroke-width="${ROOF_STROKE}" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="${snowflakePath()}" fill="none" stroke="${p.flake}" stroke-width="${FLAKE_STROKE}" stroke-linecap="round"/>`,
    `<path d="${WAVE_TOP_PATH}" fill="none" stroke="${p.waveTop}" stroke-width="${WAVE_STROKE}" stroke-linecap="round"/>`,
    `<path d="${WAVE_BOTTOM_PATH}" fill="none" stroke="${p.waveBottom}" stroke-width="${WAVE_STROKE}" stroke-linecap="round"/>`,
  ].join('');
}
