import { describe, expect, it } from 'vitest';
import { parseServiceOrderJson } from '@/features/service-order/services/json';
import { stripSensitive } from '@/features/service-order/hooks/useDraft';
import { emptyServiceOrder } from '@/features/service-order/utils/factory';

describe('importação/exportação JSON da OS', () => {
  it('importa o formato exportado pela ferramenta', () => {
    const os = emptyServiceOrder();
    os.client.name = 'Cliente';
    const r = parseServiceOrderJson({ app: 'sofiar-os', exportedAt: new Date().toISOString(), data: os });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.client.name).toBe('Cliente');
      expect(r.incomplete).toBe(true); // ainda faltam campos obrigatórios
    }
  });

  it('completa campos ausentes com valores padrão', () => {
    const r = parseServiceOrderJson({ version: 1, number: 'X1', client: { name: 'Fulano' }, items: [] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.client.city).toBe('Praia Grande');
      expect(r.data.payment.status).toBe('pendente');
    }
  });

  it('rejeita arquivos que não são OS', () => {
    expect(parseServiceOrderJson({ foo: 'bar' }).ok).toBe(false);
    expect(parseServiceOrderJson([1, 2, 3]).ok).toBe(false);
    expect(parseServiceOrderJson({ version: 1, items: 'não é lista', client: {} }).ok).toBe(false);
  });
});

describe('rascunho local', () => {
  it('não guarda CPF/CNPJ, fotos nem assinaturas', () => {
    const os = emptyServiceOrder();
    os.client.document = '529.982.247-25';
    os.photos = [{ id: '1', category: 'antes', dataUrl: 'data:image/jpeg;base64,AAA', width: 10, height: 10, caption: '' }];
    os.signatures = { client: 'data:image/png;base64,AAA', clientName: 'Fulano', technician: 'data:image/png;base64,BBB' };
    const safe = stripSensitive(os);
    expect(safe.client.document).toBe('');
    expect(safe.photos).toEqual([]);
    expect(safe.signatures.client).toBe('');
    expect(safe.signatures.technician).toBe('');
  });
});
