import { describe, expect, it } from 'vitest';
import { isValidCnpj, isValidCpf, isValidBrazilPhone, maskCep, maskCpfCnpj, maskPhone } from './masks';
import { formatDateBR, generateOsNumber, pdfFileName } from './id';
import { buildWhatsAppLink, normalizeBrazilPhone } from '@/services/whatsapp';
import { serviceOrderSchema } from '../schemas/serviceOrder';
import { duplicateServiceOrder, emptyServiceOrder } from './factory';

describe('máscaras', () => {
  it('formata telefone fixo e celular', () => {
    expect(maskPhone('13996534120')).toBe('(13) 99653-4120');
    expect(maskPhone('1334567890')).toBe('(13) 3456-7890');
    expect(maskPhone('13')).toBe('(13');
  });

  it('formata CPF, CNPJ e CEP', () => {
    expect(maskCpfCnpj('52998224725')).toBe('529.982.247-25');
    expect(maskCpfCnpj('11222333000181')).toBe('11.222.333/0001-81');
    expect(maskCep('11700000')).toBe('11700-000');
  });

  it('valida CPF e CNPJ pelos dígitos verificadores', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true);
    expect(isValidCnpj('11.222.333/0001-80')).toBe(false);
  });

  it('valida telefone brasileiro', () => {
    expect(isValidBrazilPhone('(13) 99653-4120')).toBe(true);
    expect(isValidBrazilPhone('99653-4120')).toBe(false);
  });
});

describe('numeração da OS', () => {
  it('segue o padrão AAAAMMDD-LLNNNN', () => {
    const n = generateOsNumber(new Date(2026, 10, 25));
    expect(n).toMatch(/^20261125-[A-Z]{2}\d{4}$/);
  });

  it('usa a fonte aleatória para a parte variável', () => {
    const fixed = () => new Uint32Array([0, 1, 1, 2, 3, 4]);
    expect(generateOsNumber(new Date(2026, 10, 25), fixed)).toBe('20261125-AB1234');
  });

  it('gera nome de arquivo seguro', () => {
    expect(pdfFileName('20261125-AB1234')).toBe('Sofiar-OS-20261125-AB1234.pdf');
    expect(pdfFileName('OS nº 15 / São')).toBe('Sofiar-OS-OS-n-15-Sao.pdf');
  });

  it('formata data brasileira', () => {
    expect(formatDateBR('2026-11-25')).toBe('25/11/2026');
  });
});

describe('WhatsApp', () => {
  it('codifica a mensagem corretamente', () => {
    const link = buildWhatsAppLink('Olá! Orçamento de higienização & instalação?');
    expect(link).toBe('https://wa.me/5513996534120?text=Ol%C3%A1!%20Or%C3%A7amento%20de%20higieniza%C3%A7%C3%A3o%20%26%20instala%C3%A7%C3%A3o%3F');
  });

  it('normaliza o telefone do cliente com DDI 55', () => {
    expect(normalizeBrazilPhone('(13) 99653-4120')).toBe('5513996534120');
    expect(normalizeBrazilPhone('5513996534120')).toBe('5513996534120');
    expect(normalizeBrazilPhone('013 99653-4120')).toBe('5513996534120');
  });
});

describe('schema da OS', () => {
  it('rejeita OS vazia indicando os campos obrigatórios', () => {
    const r = serviceOrderSchema.safeParse(emptyServiceOrder());
    expect(r.success).toBe(false);
    const paths = r.error!.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['technician', 'client.name', 'client.phone', 'client.street']));
  });

  it('aceita uma OS completa e válida', () => {
    const os = emptyServiceOrder();
    os.technician = 'Técnico';
    os.client = { ...os.client, name: 'Cliente', phone: '(13) 99999-0000', street: 'Rua A', number: '10', district: 'Boqueirão' };
    os.equipments[0].type = 'Split hi-wall';
    os.items[0] = { ...os.items[0], description: 'Higienização', unitCents: 20000 };
    expect(serviceOrderSchema.safeParse(os).success).toBe(true);
  });

  it('duplica a OS com novo número e sem assinaturas/fotos', () => {
    const os = emptyServiceOrder();
    os.signatures.client = 'data:image/png;base64,AAA';
    os.payment.paidCents = 5000;
    const copy = duplicateServiceOrder(os);
    expect(copy.number).not.toBe(os.number);
    expect(copy.signatures.client).toBe('');
    expect(copy.payment.paidCents).toBe(0);
    expect(copy.photos).toEqual([]);
  });
});
