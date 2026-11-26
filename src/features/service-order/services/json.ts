import { serviceOrderSchema, type ServiceOrder } from '../schemas/serviceOrder';
import { downloadBlob } from './share';
import { pdfFileName } from '../utils/id';
import { emptyServiceOrder } from '../utils/factory';

/** Exporta a OS completa em JSON (pode conter dados pessoais, fotos e assinaturas). */
export function exportServiceOrderJson(os: ServiceOrder): void {
  const payload = { app: 'sofiar-os', exportedAt: new Date().toISOString(), data: os };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(blob, pdfFileName(os.number).replace(/\.pdf$/, '.json'));
}

export type ImportResult = { ok: true; data: ServiceOrder; incomplete: boolean } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Mescla o conteúdo importado sobre uma OS vazia, para tolerar campos ausentes. */
function mergeDefaults(base: Record<string, unknown>, incoming: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(incoming)) {
    if (!(k in base)) continue;
    out[k] = isObj(base[k]) && isObj(v) ? mergeDefaults(base[k] as Record<string, unknown>, v) : v;
  }
  return out;
}

/** Issues aceitáveis: campos obrigatórios em branco ou formatos a corrigir no formulário. */
const FIXABLE = new Set(['too_small', 'custom', 'invalid_format']);

export function parseServiceOrderJson(raw: unknown): ImportResult {
  const candidate = isObj(raw) && raw.app === 'sofiar-os' ? raw.data : raw;
  if (!isObj(candidate) || candidate.version !== 1) return { ok: false, error: 'O arquivo não é uma OS válida da Sofiar.' };
  const merged = mergeDefaults(emptyServiceOrder() as unknown as Record<string, unknown>, candidate);
  const r = serviceOrderSchema.safeParse(merged);
  if (r.success) return { ok: true, data: r.data, incomplete: false };
  if (r.error.issues.every((i) => FIXABLE.has(i.code))) return { ok: true, data: merged as unknown as ServiceOrder, incomplete: true };
  return { ok: false, error: 'O arquivo tem uma estrutura inválida e não pôde ser importado.' };
}

export async function importServiceOrderJson(file: File): Promise<ImportResult> {
  if (file.size > 25 * 1024 * 1024) return { ok: false, error: 'Arquivo muito grande.' };
  try {
    return parseServiceOrderJson(JSON.parse(await file.text()));
  } catch {
    return { ok: false, error: 'Não foi possível ler o arquivo JSON.' };
  }
}
