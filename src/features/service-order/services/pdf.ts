/**
 * Geração local (no navegador) do PDF da Ordem de Serviço, em A4.
 * Nenhum dado é enviado para servidores. Carregado sob demanda (chunk separado).
 */
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { company } from '@/config/company';
import {
  OS_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  PHOTO_CATEGORIES,
  STANDARD_SERVICES,
  type ServiceOrder,
} from '../schemas/serviceOrder';
import { computeTotals, formatBRL, formatQuantity, lineTotalCents } from '../utils/money';
import { formatDateBR } from '../utils/id';

const C = {
  navy: [7, 27, 51] as const,
  brand: [0, 119, 204] as const,
  sky: [0, 184, 240] as const,
  text: [30, 41, 59] as const,
  muted: [100, 116, 139] as const,
  line: [226, 232, 240] as const,
  mist: [241, 245, 249] as const,
  white: [255, 255, 255] as const,
};

const PAGE_W = 210;
const PAGE_H = 297;
const M = 14; // margem
const CONTENT_W = PAGE_W - M * 2;
const HEADER_H = 30;
const FOOTER_H = 16;

/**
 * As fontes padrão do PDF (Helvetica) usam a codificação WinAnsi: acentos do
 * português funcionam, mas símbolos fora dela (emojis, setas) não. Normaliza o texto.
 */
export function pdfSafe(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .normalize('NFC')
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/[•●▪]/g, '-')
    .replace(/ /g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[^\n\x20-\x7E -ÿ]/g, '');
}

let logoCache: Promise<string | null> | null = null;
function loadLogo(): Promise<string | null> {
  if (!logoCache) {
    logoCache = fetch('/brand/logo-horizontal.png')
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then(
        (b) =>
          new Promise<string>((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(fr.result as string);
            fr.onerror = reject;
            fr.readAsDataURL(b);
          }),
      )
      .catch(() => null);
  }
  return logoCache;
}

/** Pré-carrega o logotipo para permitir gerar o PDF mesmo se a conexão cair depois. */
export function preloadPdfAssets(): void {
  void loadLogo();
}

type Ctx = { doc: jsPDF; y: number; os: ServiceOrder; logo: string | null };

function drawHeader(ctx: Ctx) {
  const { doc, os, logo } = ctx;
  if (logo) {
    // logo-horizontal.png tem proporção ~ 2.6:1
    doc.addImage(logo, 'PNG', M, 9, 44, 16.9, 'logo', 'FAST');
  } else {
    doc.setFont('helvetica', 'bold').setFontSize(16).setTextColor(...C.navy).text(company.name, M, 18);
  }
  doc.setFont('helvetica', 'bold').setFontSize(13).setTextColor(...C.navy);
  doc.text('ORDEM DE SERVIÇO', PAGE_W - M, 14, { align: 'right' });
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...C.muted);
  doc.text(pdfSafe(`Nº ${os.number}`), PAGE_W - M, 19.5, { align: 'right' });
  doc.text(`Emissão: ${formatDateBR(os.issueDate)}`, PAGE_W - M, 24, { align: 'right' });
  doc.setDrawColor(...C.brand).setLineWidth(0.8).line(M, HEADER_H, PAGE_W - M, HEADER_H);
  ctx.y = HEADER_H + 7;
}

function drawFooters(doc: jsPDF) {
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    const y = PAGE_H - 10;
    doc.setDrawColor(...C.line).setLineWidth(0.3).line(M, y - 5, PAGE_W - M, y - 5);
    doc.setFont('helvetica', 'bold').setFontSize(7.5).setTextColor(...C.navy);
    doc.text(pdfSafe(`${company.name} — ${company.slogan}`), M, y);
    doc.setFont('helvetica', 'normal').setTextColor(...C.muted);
    doc.text(
      pdfSafe(`WhatsApp ${company.whatsapp.display}  ·  Instagram @${company.instagram.handle}  ·  ${company.region.label}`),
      M,
      y + 3.8,
    );
    doc.text(`Página ${i} de ${total}`, PAGE_W - M, y, { align: 'right' });
    doc.text('Documento sem valor fiscal', PAGE_W - M, y + 3.8, { align: 'right' });
  }
}

function ensureSpace(ctx: Ctx, h: number) {
  if (ctx.y + h > PAGE_H - FOOTER_H - 4) {
    ctx.doc.addPage();
    drawHeader(ctx);
  }
}

/** Título de seção. `keepWith` (mm) reserva espaço para o conteúdo seguinte (evita título órfão). */
function sectionTitle(ctx: Ctx, title: string, keepWith = 14) {
  ensureSpace(ctx, 6 + keepWith);
  const { doc } = ctx;
  doc.setFillColor(...C.brand).rect(M, ctx.y - 3.4, 1.2, 4.6, 'F');
  doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...C.navy);
  doc.text(pdfSafe(title.toUpperCase()), M + 3.5, ctx.y);
  ctx.y += 5;
}

/** Grade de pares rótulo/valor em N colunas. */
function fieldGrid(ctx: Ctx, fields: [string, string][], cols = 2) {
  const { doc } = ctx;
  const visible = fields.filter(([, v]) => v && v.trim());
  if (!visible.length) return;
  const gap = 4;
  const colW = (CONTENT_W - gap * (cols - 1)) / cols;
  for (let i = 0; i < visible.length; i += cols) {
    const row = visible.slice(i, i + cols);
    const heights = row.map(([, v]) => doc.setFontSize(9.5).splitTextToSize(pdfSafe(v), colW).length * 4.2 + 4.2);
    const h = Math.max(...heights) + 2;
    ensureSpace(ctx, h);
    row.forEach(([label, value], j) => {
      const x = M + j * (colW + gap);
      doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(...C.muted).text(pdfSafe(label), x, ctx.y);
      doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(...C.text);
      doc.text(doc.splitTextToSize(pdfSafe(value), colW), x, ctx.y + 4.2);
    });
    ctx.y += h;
  }
  ctx.y += 2;
}

/** Bloco de texto longo, com quebra de linha e de página automáticas. */
function textBlock(ctx: Ctx, label: string, value: string) {
  const v = pdfSafe(value).trim();
  if (!v) return;
  const { doc } = ctx;
  ensureSpace(ctx, 12);
  doc.setFont('helvetica', 'bold').setFontSize(8).setTextColor(...C.muted).text(pdfSafe(label.toUpperCase()), M, ctx.y);
  ctx.y += 4.5;
  doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...C.text);
  const lines: string[] = doc.splitTextToSize(v, CONTENT_W);
  for (const line of lines) {
    ensureSpace(ctx, 4.6);
    // reaplica o estilo: o cabeçalho de uma nova página altera fonte e cor
    doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...C.text);
    doc.text(line, M, ctx.y);
    ctx.y += 4.4;
  }
  ctx.y += 3;
}

const tableTheme = {
  theme: 'plain' as const,
  styles: { font: 'helvetica', fontSize: 8.8, textColor: C.text as unknown as [number, number, number], cellPadding: { top: 1.7, bottom: 1.7, left: 2.5, right: 2.5 }, overflow: 'linebreak' as const },
  headStyles: { fillColor: C.navy as unknown as [number, number, number], textColor: C.white as unknown as [number, number, number], fontStyle: 'bold' as const, fontSize: 8 },
  alternateRowStyles: { fillColor: C.mist as unknown as [number, number, number] },
  margin: { left: M, right: M, top: HEADER_H + 7, bottom: FOOTER_H + 6 },
};

function table(ctx: Ctx, head: string[], body: string[][], columnStyles: Record<number, object> = {}) {
  autoTable(ctx.doc, {
    ...tableTheme,
    startY: ctx.y,
    head: [head.map(pdfSafe)],
    body: body.map((r) => r.map(pdfSafe)),
    columnStyles,
    showHead: 'everyPage',
    didParseCell: (data) => {
      const align = (columnStyles[data.column.index] as { halign?: 'left' | 'center' | 'right' } | undefined)?.halign;
      if (data.section === 'head' && align) data.cell.styles.halign = align;
    },
    willDrawPage: (data) => {
      // Nova página criada pela tabela: redesenha o cabeçalho institucional.
      if (data.pageNumber > 1) drawHeader(ctx);
    },
  });
  // @ts-expect-error lastAutoTable é adicionado pelo plugin
  ctx.y = (ctx.doc.lastAutoTable?.finalY ?? ctx.y) + 6;
}

export async function buildServiceOrderPdf(os: ServiceOrder): Promise<Blob> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  doc.setProperties({
    title: pdfSafe(`Ordem de Serviço ${os.number} - ${company.name}`),
    subject: 'Ordem de Serviço',
    author: company.name,
    creator: company.name,
  });
  const ctx: Ctx = { doc, y: 0, os, logo: await loadLogo() };
  drawHeader(ctx);

  // Faixa de identificação
  doc.setFillColor(...C.mist).roundedRect(M, ctx.y - 4, CONTENT_W, 15, 2, 2, 'F');
  const idCols: [string, string][] = [
    ['Nº da OS', os.number],
    ['Data do atendimento', formatDateBR(os.serviceDate)],
    ['Técnico responsável', os.technician],
    ['Status', OS_STATUS[os.status]],
  ];
  const idW = CONTENT_W / 4;
  idCols.forEach(([l, v], i) => {
    const x = M + 4 + i * idW;
    doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(...C.muted).text(l, x, ctx.y + 1);
    const color = i === 3 ? C.brand : C.navy;
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(color[0], color[1], color[2]);
    doc.text(doc.splitTextToSize(pdfSafe(v), idW - 6)[0] ?? '', x, ctx.y + 6);
  });
  ctx.y += 18;

  // Cliente
  const c = os.client;
  sectionTitle(ctx, 'Dados do cliente');
  const address = [c.street, c.number].filter(Boolean).join(', ') + (c.complement ? ` - ${c.complement}` : '');
  fieldGrid(ctx, [
    ['Nome / Razão social', c.name],
    ['CPF / CNPJ', c.document],
    ['Telefone', c.phone],
    ['E-mail', c.email],
    ['Endereço', address],
    ['Bairro', c.district],
    ['Cidade', c.city],
    ['CEP', c.cep],
  ]);

  // Equipamentos
  const equipments = os.equipments.filter((e) => e.type || e.brand || e.model);
  if (equipments.length) {
    sectionTitle(ctx, 'Equipamentos', 22);
    table(
      ctx,
      ['Tipo', 'Marca / Modelo', 'Nº de série', 'Capacidade', 'Tensão', 'Local', 'Qtd.'],
      equipments.map((e) => [e.type, [e.brand, e.model].filter(Boolean).join(' / '), e.serial, e.btus ? `${e.btus} BTUs` : '', e.voltage, e.location, String(e.quantity)]),
      { 6: { halign: 'center', cellWidth: 11 }, 3: { cellWidth: 24 }, 4: { cellWidth: 16 } },
    );
  }

  // Serviços
  const serviceNames = [...os.services.map((s) => STANDARD_SERVICES[s]), ...os.customServices.filter(Boolean)];
  if (serviceNames.length) {
    sectionTitle(ctx, 'Serviços');
    doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...C.text);
    const lines: string[] = doc.splitTextToSize(pdfSafe(serviceNames.map((s) => `• ${s}`).join('    ').replace(/•/g, '-')), CONTENT_W);
    for (const l of lines) {
      ensureSpace(ctx, 5);
      doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...C.text);
      doc.text(l, M, ctx.y);
      ctx.y += 4.6;
    }
    ctx.y += 3;
  }

  // Diagnóstico
  const r = os.report;
  if (Object.values(r).some((v) => v.trim())) {
    sectionTitle(ctx, 'Diagnóstico técnico');
    textBlock(ctx, 'Problema relatado pelo cliente', r.complaint);
    textBlock(ctx, 'Diagnóstico técnico', r.diagnosis);
    textBlock(ctx, 'Serviços executados', r.performed);
    textBlock(ctx, 'Peças substituídas', r.parts);
  }

  // Valores
  const items = os.items.filter((i) => i.description.trim());
  const totals = computeTotals({ items, discount: os.discount, surchargeCents: os.surchargeCents, paidCents: os.payment.paidCents });
  if (items.length) {
    sectionTitle(ctx, 'Serviços e materiais', 22);
    table(
      ctx,
      ['Descrição', 'Qtd.', 'Valor unitário', 'Total'],
      items.map((i) => [i.description, formatQuantity(i.quantity), formatBRL(i.unitCents), formatBRL(lineTotalCents(i.quantity, i.unitCents))]),
      { 1: { halign: 'center', cellWidth: 16 }, 2: { halign: 'right', cellWidth: 32 }, 3: { halign: 'right', cellWidth: 32 } },
    );

    const rows: [string, string][] = [['Subtotal', formatBRL(totals.subtotalCents)]];
    if (totals.discountCents)
      rows.push([
        os.discount.type === 'percent' ? `Desconto (${(os.discount.value / 100).toLocaleString('pt-BR')}%)` : 'Desconto',
        `- ${formatBRL(totals.discountCents)}`,
      ]);
    if (totals.surchargeCents) rows.push(['Acréscimos', `+ ${formatBRL(totals.surchargeCents)}`]);
    const boxW = 82;
    const boxX = PAGE_W - M - boxW;
    ensureSpace(ctx, rows.length * 5.5 + 16);
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...C.text);
    rows.forEach(([l, v]) => {
      doc.text(pdfSafe(l), boxX + 3, ctx.y);
      doc.text(pdfSafe(v), PAGE_W - M - 3, ctx.y, { align: 'right' });
      ctx.y += 5.5;
    });
    doc.setFillColor(...C.navy).roundedRect(boxX, ctx.y - 3, boxW, 11, 2, 2, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...C.white).text('VALOR TOTAL', boxX + 3, ctx.y + 4);
    doc.setFontSize(12.5).text(pdfSafe(formatBRL(totals.totalCents)), PAGE_W - M - 3, ctx.y + 4.2, { align: 'right' });
    ctx.y += 16;
  }

  // Pagamento
  const p = os.payment;
  if (items.length || p.method || p.paidCents) {
    sectionTitle(ctx, 'Pagamento');
    fieldGrid(
      ctx,
      [
        ['Forma de pagamento', p.method ? PAYMENT_METHODS[p.method] : 'A definir'],
        ['Situação', PAYMENT_STATUS[p.status]],
        ['Valor pago', formatBRL(totals.paidCents)],
        ['Saldo restante', formatBRL(totals.balanceCents)],
        ['Observações do pagamento', p.notes],
      ],
      4,
    );
  }

  // Garantia (somente o que foi informado)
  const w = os.warranty;
  if (w.term || w.conditions || w.notes) {
    sectionTitle(ctx, 'Garantia');
    fieldGrid(ctx, [['Prazo de garantia informado', w.term]], 1);
    textBlock(ctx, 'Condições', w.conditions);
    textBlock(ctx, 'Observações', w.notes);
    doc.setFont('helvetica', 'italic').setFontSize(7.5).setTextColor(...C.muted);
    const legal: string[] = doc.splitTextToSize('As condições acima não excluem nem limitam os direitos assegurados ao consumidor pela legislação vigente (Código de Defesa do Consumidor).', CONTENT_W);
    ensureSpace(ctx, legal.length * 3.5 + 2);
    doc.text(legal, M, ctx.y);
    ctx.y += legal.length * 3.5 + 4;
  }

  if (r.recommendations.trim() || r.notes.trim()) {
    sectionTitle(ctx, 'Recomendações e observações');
    textBlock(ctx, 'Recomendações técnicas', r.recommendations);
    textBlock(ctx, 'Observações adicionais', r.notes);
  }

  // Fotos (2 por linha)
  if (os.photos.length) {
    sectionTitle(ctx, 'Registro fotográfico', 72);
    const gap = 6;
    const cellW = (CONTENT_W - gap) / 2;
    const maxH = 62;
    for (let i = 0; i < os.photos.length; i += 2) {
      const pair = os.photos.slice(i, i + 2);
      // Dimensões já registradas na compressão: não é preciso decodificar a imagem novamente.
      const sizes = pair.map(({ width: iw, height: ih }) => {
        const ratio = ih / iw;
        let wmm = cellW;
        let hmm = cellW * ratio;
        if (hmm > maxH) {
          hmm = maxH;
          wmm = maxH / ratio;
        }
        return { wmm, hmm };
      });
      const rowH = Math.max(...sizes.map((s) => s.hmm)) + 10;
      ensureSpace(ctx, rowH);
      pair.forEach((ph, j) => {
        const x = M + j * (cellW + gap);
        const { wmm, hmm } = sizes[j];
        doc.setFillColor(...C.mist).rect(x, ctx.y, cellW, rowH - 9, 'F');
        doc.addImage(ph.dataUrl, 'JPEG', x + (cellW - wmm) / 2, ctx.y, wmm, hmm, ph.id, 'FAST');
        doc.setFont('helvetica', 'bold').setFontSize(7.5).setTextColor(...C.navy);
        doc.text(pdfSafe(PHOTO_CATEGORIES[ph.category]), x, ctx.y + rowH - 5);
        if (ph.caption) {
          doc.setFont('helvetica', 'normal').setTextColor(...C.muted);
          doc.text(doc.splitTextToSize(pdfSafe(ph.caption), cellW)[0] ?? '', x, ctx.y + rowH - 1.5);
        }
      });
      ctx.y += rowH + 4;
    }
  }

  // Assinaturas
  const s = os.signatures;
  if (s.client || s.technician) {
    sectionTitle(ctx, 'Assinaturas', 40);
    const colW = (CONTENT_W - 12) / 2;
    const sigs: [string, string, string][] = [
      [s.client, s.clientName || os.client.name, 'Cliente'],
      [s.technician, os.technician, 'Técnico responsável'],
    ];
    sigs.forEach(([img, name, role], i) => {
      const x = M + i * (colW + 12);
      if (img) doc.addImage(img, 'PNG', x + colW / 2 - 30, ctx.y, 60, 22, `sig${i}`, 'FAST');
      doc.setDrawColor(...C.muted).setLineWidth(0.3).line(x, ctx.y + 24, x + colW, ctx.y + 24);
      doc.setFont('helvetica', 'bold').setFontSize(8.5).setTextColor(...C.text).text(pdfSafe(name || ' '), x + colW / 2, ctx.y + 28.5, { align: 'center' });
      doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(...C.muted).text(role, x + colW / 2, ctx.y + 32, { align: 'center' });
    });
    ctx.y += 36;
    doc.setFont('helvetica', 'italic').setFontSize(7).setTextColor(...C.muted);
    doc.text('Assinaturas manuscritas coletadas em tela, sem certificação digital.', M, ctx.y);
    ctx.y += 4;
  }

  drawFooters(doc);
  return doc.output('blob');
}
