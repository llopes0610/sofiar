import { describe, expect, it } from 'vitest';
import {
  computeTotals,
  digitsToCents,
  discountCents,
  formatBRL,
  formatQuantity,
  lineTotalCents,
  parseBRLToCents,
  percentToBasisPoints,
  suggestPaymentStatus,
} from './money';

describe('formatBRL', () => {
  it('formata centavos em reais no padrão brasileiro', () => {
    expect(formatBRL(0)).toBe('R$ 0,00');
    expect(formatBRL(12345)).toBe('R$ 123,45');
    expect(formatBRL(123456789)).toBe('R$ 1.234.567,89');
  });
});

describe('parseBRLToCents', () => {
  it.each([
    ['1.234,56', 123456],
    ['1234,5', 123450],
    ['R$ 10', 1000],
    ['0,10', 10],
    ['1234.56', 123456],
    ['', 0],
    ['abc', 0],
  ])('%s -> %i', (input, expected) => {
    expect(parseBRLToCents(input)).toBe(expected);
  });
});

describe('digitsToCents', () => {
  it('usa apenas os dígitos digitados (máscara monetária)', () => {
    expect(digitsToCents('R$ 1.234,56')).toBe(123456);
    expect(digitsToCents('5')).toBe(5);
    expect(digitsToCents('')).toBe(0);
    expect(digitsToCents('000150')).toBe(150);
  });
});

describe('lineTotalCents', () => {
  it('multiplica sem erro de ponto flutuante', () => {
    // 0,1 + 0,2 clássico: 3 × R$ 0,10 deve ser exatamente R$ 0,30
    expect(lineTotalCents(3, 10)).toBe(30);
    expect(lineTotalCents(1, 19990)).toBe(19990);
    expect(lineTotalCents(2.5, 4590)).toBe(11475);
  });

  it('arredonda ao centavo mais próximo com quantidades fracionadas', () => {
    expect(lineTotalCents(1.33, 1000)).toBe(1330);
    expect(lineTotalCents(0.333, 100)).toBe(33); // quantidade limitada a 2 casas
    expect(lineTotalCents(1.5, 333)).toBe(500); // 499,5 -> 500
  });

  it('trata quantidades inválidas como zero', () => {
    expect(lineTotalCents(-1, 1000)).toBe(0);
    expect(lineTotalCents(Number.NaN, 1000)).toBe(0);
  });
});

describe('desconto', () => {
  it('aplica desconto em reais limitado ao subtotal', () => {
    expect(discountCents(10000, { type: 'amount', value: 2500 })).toBe(2500);
    expect(discountCents(10000, { type: 'amount', value: 50000 })).toBe(10000);
  });

  it('aplica desconto percentual em pontos-base', () => {
    expect(discountCents(10000, { type: 'percent', value: 1000 })).toBe(1000); // 10%
    expect(discountCents(9999, { type: 'percent', value: 1050 })).toBe(1050); // 10,5% de 99,99 = 10,49895
    expect(discountCents(10000, { type: 'percent', value: 20000 })).toBe(10000); // limitado a 100%
  });

  it('converte percentual digitado em pontos-base', () => {
    expect(percentToBasisPoints('10')).toBe(1000);
    expect(percentToBasisPoints('10,5')).toBe(1050);
    expect(percentToBasisPoints('150')).toBe(10000);
    expect(percentToBasisPoints('-5')).toBe(0);
  });
});

describe('computeTotals', () => {
  const items = [
    { quantity: 1, unitCents: 35000 }, // instalação
    { quantity: 3, unitCents: 4590 }, // 3 m de tubulação
    { quantity: 1, unitCents: 1990 },
  ];

  it('calcula subtotal, desconto, acréscimo, total e saldo', () => {
    const t = computeTotals({ items, discount: { type: 'amount', value: 2000 }, surchargeCents: 1500, paidCents: 20000 });
    expect(t.subtotalCents).toBe(35000 + 13770 + 1990);
    expect(t.discountCents).toBe(2000);
    expect(t.surchargeCents).toBe(1500);
    expect(t.totalCents).toBe(50760 - 2000 + 1500);
    expect(t.balanceCents).toBe(50260 - 20000);
    expect(t.overpaidCents).toBe(0);
  });

  it('indica valor pago acima do total', () => {
    const t = computeTotals({ items: [{ quantity: 1, unitCents: 10000 }], discount: { type: 'amount', value: 0 }, surchargeCents: 0, paidCents: 12000 });
    expect(t.balanceCents).toBe(0);
    expect(t.overpaidCents).toBe(2000);
  });

  it('nunca gera total negativo', () => {
    const t = computeTotals({ items: [{ quantity: 1, unitCents: 1000 }], discount: { type: 'percent', value: 10000 }, surchargeCents: 0, paidCents: 0 });
    expect(t.totalCents).toBe(0);
  });

  it('lida com lista vazia', () => {
    const t = computeTotals({ items: [], discount: { type: 'percent', value: 1000 }, surchargeCents: 0, paidCents: 0 });
    expect(t).toMatchObject({ subtotalCents: 0, discountCents: 0, totalCents: 0, balanceCents: 0 });
  });

  it('soma muitos valores sem acumular erro', () => {
    const many = Array.from({ length: 1000 }, () => ({ quantity: 1, unitCents: 10 }));
    expect(computeTotals({ items: many, discount: { type: 'amount', value: 0 }, surchargeCents: 0, paidCents: 0 }).totalCents).toBe(10000);
  });
});

describe('suggestPaymentStatus', () => {
  it('sugere a situação do pagamento', () => {
    expect(suggestPaymentStatus(10000, 0)).toBe('pendente');
    expect(suggestPaymentStatus(10000, 5000)).toBe('parcial');
    expect(suggestPaymentStatus(10000, 10000)).toBe('pago');
  });
});

describe('formatQuantity', () => {
  it('formata com vírgula decimal', () => {
    expect(formatQuantity(2.5)).toBe('2,5');
    expect(formatQuantity(3)).toBe('3');
  });
});
