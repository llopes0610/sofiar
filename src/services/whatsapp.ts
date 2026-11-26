import { company } from '@/config/company';

/** Contextos de origem identificados na mensagem enviada ao WhatsApp. */
export type WhatsAppContext =
  | 'orcamento-geral'
  | 'instalacao'
  | 'manutencao-preventiva'
  | 'manutencao-corretiva'
  | 'manutencao'
  | 'higienizacao'
  | 'climatizacao'
  | 'suporte-tecnico'
  | 'atendimento-comercial'
  | 'sinais-de-manutencao';

const intro = 'Olá! Encontrei a Sofiar Refrigeração pelo site e gostaria de';

export const whatsappMessages: Record<WhatsAppContext, string> = {
  'orcamento-geral': `${intro} solicitar um orçamento.`,
  instalacao: `${intro} solicitar um orçamento para instalação de ar-condicionado.`,
  'manutencao-preventiva': `${intro} solicitar um orçamento para manutenção preventiva de ar-condicionado.`,
  'manutencao-corretiva': `${intro} solicitar uma avaliação para manutenção corretiva do meu ar-condicionado.`,
  manutencao: `${intro} solicitar um orçamento para manutenção de ar-condicionado.`,
  higienizacao: `${intro} solicitar um orçamento para higienização de ar-condicionado.`,
  climatizacao: `${intro} conversar sobre uma solução de climatização para o meu ambiente.`,
  'suporte-tecnico': `${intro} solicitar suporte técnico para o meu ar-condicionado.`,
  'atendimento-comercial': `${intro} solicitar um atendimento comercial para minha empresa.`,
  'sinais-de-manutencao': `${intro} uma avaliação: meu ar-condicionado está apresentando sinais de que precisa de manutenção.`,
};

/** Normaliza um telefone brasileiro para o formato aceito pelo wa.me (somente dígitos, com 55). */
export function normalizeBrazilPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) return digits;
  return `55${digits.replace(/^0+/, '')}`;
}

/** Gera um link wa.me com mensagem codificada corretamente. */
export function buildWhatsAppLink(message?: string, phone: string = company.whatsapp.number): string {
  const number = normalizeBrazilPhone(phone);
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function whatsappLinkFor(context: WhatsAppContext): string {
  return buildWhatsAppLink(whatsappMessages[context]);
}
