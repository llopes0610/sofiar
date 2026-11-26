/**
 * Gera o número da OS: AAAAMMDD-LLNNNN (ex.: 20261125-AB1234).
 * A parte aleatória (2 letras + 4 dígitos = 6,76 milhões de combinações por dia)
 * vem de crypto.getRandomValues, reduzindo colisões entre dispositivos diferentes
 * sem necessidade de banco de dados.
 */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sem I e O, para não confundir com 1 e 0

type RandomSource = (n: number) => Uint32Array;

const defaultRandom: RandomSource = (n) => {
  const arr = new Uint32Array(n);
  globalThis.crypto.getRandomValues(arr);
  return arr;
};

export function formatDateCompact(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function generateOsNumber(date: Date = new Date(), random: RandomSource = defaultRandom): string {
  const r = random(6);
  const letters = LETTERS[r[0] % LETTERS.length] + LETTERS[r[1] % LETTERS.length];
  const digits = Array.from(r.slice(2), (v) => String(v % 10)).join('');
  return `${formatDateCompact(date)}-${letters}${digits}`;
}

/** Nome de arquivo seguro: Sofiar-OS-20261125-AB1234.pdf */
export function pdfFileName(osNumber: string): string {
  const safe = osNumber
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `Sofiar-OS-${safe || 'sem-numero'}.pdf`;
}

/** ID curto para listas internas (equipamentos, itens, fotos). */
export function uid(): string {
  const r = defaultRandom(2);
  return `${r[0].toString(36)}${r[1].toString(36)}`;
}

/** Data local no formato AAAA-MM-DD (para <input type="date">). */
export function todayISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** "2026-11-25" -> "25/11/2026" */
export function formatDateBR(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}
