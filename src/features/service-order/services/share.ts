import { company } from '@/config/company';
import { buildWhatsAppLink, normalizeBrazilPhone } from '@/services/whatsapp';
import type { ServiceOrder } from '../schemas/serviceOrder';

export function clientMessage(os: ServiceOrder): string {
  const firstName = os.client.name.trim().split(/\s+/)[0] || '';
  return [
    `Olá${firstName ? `, ${firstName}` : ''}! Tudo bem?`,
    '',
    `Segue a Ordem de Serviço nº ${os.number}, referente ao atendimento realizado pela ${company.name}.`,
    '',
    'Agradecemos pela confiança e permanecemos à disposição.',
    '',
    `${company.name} — ${company.slogan.replace(/\.$/, '')}.`,
  ].join('\n');
}

/** Verifica se o navegador consegue compartilhar ARQUIVOS pelo menu nativo. */
export function canShareFile(file: File): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
}

export type ShareResult = 'shared' | 'cancelled' | 'unsupported';

/** Compartilha o PDF pelo menu nativo (onde o técnico pode escolher o WhatsApp). */
export async function sharePdf(file: File, os: ServiceOrder): Promise<ShareResult> {
  if (!canShareFile(file)) return 'unsupported';
  try {
    await navigator.share({ files: [file], title: `Ordem de Serviço ${os.number}`, text: clientMessage(os) });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    return 'unsupported';
  }
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/**
 * Link do WhatsApp do CLIENTE com a mensagem. Links wa.me não anexam arquivos:
 * o PDF precisa ser anexado manualmente pelo técnico na conversa.
 */
export function clientWhatsAppLink(os: ServiceOrder): string | null {
  const phone = normalizeBrazilPhone(os.client.phone);
  if (phone.length < 12) return null;
  return buildWhatsAppLink(clientMessage(os), phone);
}

/** Imprime o PDF por um iframe oculto; se o navegador bloquear, abre em nova aba. */
export function printPdf(url: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  iframe.src = url;
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.open(url, '_blank', 'noopener');
    }
    setTimeout(() => iframe.remove(), 60_000);
  };
  document.body.appendChild(iframe);
}
