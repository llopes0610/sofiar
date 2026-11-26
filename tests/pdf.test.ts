import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { buildServiceOrderPdf, pdfSafe } from '@/features/service-order/services/pdf';
import { emptyServiceOrder, newLineItem } from '@/features/service-order/utils/factory';
import { serviceOrderSchema } from '@/features/service-order/schemas/serviceOrder';
import sharp from 'sharp';

async function fakeImage(format: 'jpeg' | 'png', width: number, height: number, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${color}"/><path d="M20 ${height - 30} Q ${width / 2} 10 ${width - 20} ${height - 40}" stroke="#071B33" stroke-width="8" fill="none"/></svg>`;
  const buf = await sharp(Buffer.from(svg))[format]().toBuffer();
  return `data:image/${format};base64,${buf.toString('base64')}`;
}

function sampleOrder() {
  const os = emptyServiceOrder(new Date(2026, 10, 25));
  os.number = '20261125-AB1234';
  os.technician = 'Técnico Responsável';
  os.status = 'concluido';
  os.client = {
    name: 'João da Conceição Ação',
    document: '529.982.247-25',
    phone: '(13) 99999-0000',
    email: 'cliente@exemplo.com',
    street: 'Avenida Presidente Castelo Branco',
    number: '1000',
    complement: 'Apto 52',
    district: 'Boqueirão',
    city: 'Praia Grande',
    cep: '11700-000',
  };
  os.equipments[0] = { ...os.equipments[0], type: 'Split inverter', brand: 'Daikin', model: 'EcoSwing', btus: '12.000', voltage: '220 V', location: 'Quarto', quantity: 2 };
  os.services = ['higienizacao', 'preventiva'];
  os.customServices = ['Troca de capacitor'];
  const long = 'Verificação técnica com atenção à drenagem, limpeza da serpentina, bandeja e turbina — “texto com aspas” e acentuação: ç ã õ é ê í ó ú. ';
  os.report = { complaint: long.repeat(4), diagnosis: long.repeat(12), performed: long.repeat(12), parts: 'Capacitor 35µF', recommendations: long.repeat(3), notes: '' };
  os.items = Array.from({ length: 35 }, (_, i) => ({ ...newLineItem(`Item de serviço ou material nº ${i + 1}`), quantity: 1 + (i % 3) * 0.5, unitCents: 1990 + i * 100 }));
  os.discount = { type: 'percent', value: 1000 };
  os.surchargeCents = 5000;
  os.payment = { method: 'pix', status: 'parcial', paidCents: 20000, notes: 'Restante na conclusão' };
  os.warranty = { term: 'Conforme combinado', conditions: 'Condições informadas ao cliente.', notes: '' };
  return os;
}

describe('PDF da ordem de serviço', () => {
  it('normaliza caracteres não suportados mantendo a acentuação', () => {
    expect(pdfSafe('Ação — “ok” • teste… 😀 →')).toBe('Ação - "ok" - teste...  ');
  });

  it('gera um A4 com múltiplas páginas para conteúdo longo', async () => {
    const os = sampleOrder();
    // Fotos (paisagem e retrato) e assinaturas
    const landscape = await fakeImage('jpeg', 1280, 960, '#00B8F0');
    const portrait = await fakeImage('jpeg', 960, 1280, '#0077CC');
    os.photos = [
      { id: 'p1', category: 'antes', dataUrl: landscape, width: 1280, height: 960, caption: 'Evaporadora antes da limpeza' },
      { id: 'p2', category: 'depois', dataUrl: portrait, width: 960, height: 1280, caption: 'Após a higienização' },
      { id: 'p3', category: 'problema', dataUrl: landscape, width: 1280, height: 960, caption: '' },
    ];
    os.signatures = { client: await fakeImage('png', 600, 220, '#FFFFFF'), clientName: '', technician: await fakeImage('png', 600, 220, '#FFFFFF') };
    expect(serviceOrderSchema.safeParse(os).success).toBe(true);
    const blob = await buildServiceOrderPdf(os);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const raw = new TextDecoder('latin1').decode(bytes);
    expect(raw.startsWith('%PDF-')).toBe(true);
    const pages = raw.match(/\/Type \/Page\b/g)?.length ?? 0;
    expect(pages).toBeGreaterThanOrEqual(3);
    expect(blob.size).toBeLessThan(600_000);

    // Salva uma amostra para inspeção visual quando solicitado.
    if (process.env.PDF_SAMPLE_DIR) {
      mkdirSync(process.env.PDF_SAMPLE_DIR, { recursive: true });
      writeFileSync(`${process.env.PDF_SAMPLE_DIR}/Sofiar-OS-amostra.pdf`, bytes);
    }
  });
});
