/**
 * Regras monetárias da OS. TODOS os valores são inteiros em centavos para
 * evitar imprecisões de ponto flutuante (ex.: 0,1 + 0,2).
 */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 12345 -> "R$ 123,45" (com espaço comum, para compatibilidade com o PDF). */
export function formatBRL(cents: number): string {
  return brl.format((Number.isFinite(cents) ? cents : 0) / 100).replace(/ /g, ' ');
}

/** Converte qualquer texto digitado em centavos considerando apenas os dígitos (máscara "da direita"). */
export function digitsToCents(input: string): number {
  const digits = input.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13);
  return digits ? parseInt(digits, 10) : 0;
}

/**
 * Converte um valor em reais escrito pelo usuário ("1.234,56", "1234.5", "R$ 10") em centavos,
 * sem usar aritmética de ponto flutuante.
 */
export function parseBRLToCents(input: string): number {
  const clean = input.replace(/[^\d,.-]/g, '').trim();
  if (!clean) return 0;
  const negative = clean.startsWith('-');
  const body = clean.replace(/-/g, '');
  const lastSep = Math.max(body.lastIndexOf(','), body.lastIndexOf('.'));
  let intPart = body;
  let decPart = '';
  if (lastSep >= 0 && body.length - lastSep - 1 <= 2) {
    intPart = body.slice(0, lastSep);
    decPart = body.slice(lastSep + 1);
  }
  intPart = intPart.replace(/[.,]/g, '') || '0';
  decPart = (decPart + '00').slice(0, 2);
  const cents = parseInt(intPart, 10) * 100 + parseInt(decPart, 10);
  return negative ? -cents : cents;
}

/** Quantidades aceitam até 2 casas decimais (ex.: 2,5 metros de tubulação). Retorna centésimos inteiros. */
export function quantityToHundredths(qty: number): number {
  if (!Number.isFinite(qty) || qty < 0) return 0;
  return Math.round(qty * 100);
}

/** Total de uma linha = quantidade × valor unitário, arredondado ao centavo (meio para cima). */
export function lineTotalCents(qty: number, unitCents: number): number {
  const q = quantityToHundredths(qty);
  return Math.round((q * Math.trunc(unitCents)) / 100);
}

/** "10,5" -> 1050 pontos-base (10,50%). Limitado a 0–100%. */
export function percentToBasisPoints(input: string | number): number {
  const s = typeof input === 'number' ? String(input) : input;
  const bp = parseBRLToCents(s); // mesma regra: 2 casas decimais
  return Math.min(Math.max(bp, 0), 10000);
}

export type DiscountInput = { type: 'amount' | 'percent'; value: number };

export type TotalsInput = {
  items: { quantity: number; unitCents: number }[];
  discount: DiscountInput;
  surchargeCents: number;
  paidCents: number;
};

export type Totals = {
  subtotalCents: number;
  discountCents: number;
  surchargeCents: number;
  totalCents: number;
  paidCents: number;
  balanceCents: number;
  /** Valor pago acima do total (troco/crédito). */
  overpaidCents: number;
};

export function discountCents(subtotal: number, discount: DiscountInput): number {
  if (subtotal <= 0) return 0;
  const raw =
    discount.type === 'percent'
      ? Math.round((subtotal * Math.min(Math.max(Math.trunc(discount.value), 0), 10000)) / 10000)
      : Math.max(Math.trunc(discount.value), 0);
  return Math.min(raw, subtotal);
}

export function computeTotals(input: TotalsInput): Totals {
  const subtotalCents = input.items.reduce((sum, it) => sum + lineTotalCents(it.quantity, it.unitCents), 0);
  const disc = discountCents(subtotalCents, input.discount);
  const surchargeCents = Math.max(Math.trunc(input.surchargeCents || 0), 0);
  const totalCents = Math.max(subtotalCents - disc + surchargeCents, 0);
  const paidCents = Math.max(Math.trunc(input.paidCents || 0), 0);
  return {
    subtotalCents,
    discountCents: disc,
    surchargeCents,
    totalCents,
    paidCents,
    balanceCents: Math.max(totalCents - paidCents, 0),
    overpaidCents: Math.max(paidCents - totalCents, 0),
  };
}

/** Sugestão de situação de pagamento a partir dos valores. */
export function suggestPaymentStatus(totalCents: number, paidCents: number): 'pendente' | 'parcial' | 'pago' {
  if (paidCents <= 0) return 'pendente';
  if (paidCents >= totalCents) return 'pago';
  return 'parcial';
}

/** Formata uma quantidade com até 2 casas, no padrão brasileiro. */
export function formatQuantity(qty: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(quantityToHundredths(qty) / 100);
}
