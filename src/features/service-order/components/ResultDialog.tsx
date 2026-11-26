import { useState } from 'react';
import { CheckCircle2, Copy, Download, Eye, FilePlus2, Pencil, Printer, Share2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/brand/SocialIcons';
import { Dialog } from './Dialog';
import type { ServiceOrder } from '../schemas/serviceOrder';
import { canShareFile, clientWhatsAppLink, downloadBlob, printPdf, sharePdf } from '../services/share';

export type PdfResult = { blob: Blob; file: File; url: string; os: ServiceOrder };

type Props = {
  result: PdfResult | null;
  onClose: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onNew: () => void;
  onView: () => void;
};

export function ResultDialog({ result, onClose, onEdit, onDuplicate, onNew, onView }: Props) {
  const [notice, setNotice] = useState<string>('');
  if (!result) return <Dialog open={false} onClose={onClose} title="">{null}</Dialog>;

  const { file, blob, os, url } = result;
  const canShare = canShareFile(file);
  const waLink = clientWhatsAppLink(os);
  const sizeKb = Math.max(1, Math.round(blob.size / 1024));

  const share = async () => {
    setNotice('');
    const r = await sharePdf(file, os);
    if (r === 'unsupported') setNotice('Este navegador não permite compartilhar arquivos. Use “Baixar PDF” e anexe no WhatsApp.');
  };

  const whatsapp = () => {
    // wa.me não anexa arquivos: baixamos o PDF e abrimos a conversa para anexo manual.
    downloadBlob(blob, file.name);
    if (waLink) window.open(waLink, '_blank', 'noopener');
    setNotice(
      waLink
        ? 'PDF baixado e conversa aberta. No WhatsApp, toque no clipe (📎) › Documento e selecione o arquivo baixado.'
        : 'PDF baixado. O telefone do cliente parece incompleto — confira o número para abrir a conversa.',
    );
  };

  const btn = 'flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 text-center text-[0.8rem] font-bold text-navy transition hover:border-brand hover:text-brand disabled:opacity-40';

  return (
    <Dialog open onClose={onClose} title="Ordem de serviço gerada" size="md">
      <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate font-bold text-navy">{file.name}</p>
          <p className="text-sm text-ink-muted">
            {os.client.name || 'Cliente'} · {sizeKb} KB
          </p>
        </div>
      </div>

      <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wider text-ink-soft">Enviar ao cliente</p>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={share} disabled={!canShare} className={`${btn} !border-brand !bg-brand !text-white hover:!bg-brand-600`}>
          <Share2 className="h-5 w-5" aria-hidden="true" />
          Compartilhar PDF
        </button>
        <button type="button" onClick={whatsapp} className={`${btn} !border-whatsapp !bg-whatsapp !text-[#05351B]`}>
          <WhatsAppIcon className="h-5 w-5" />
          Mensagem no WhatsApp
        </button>
      </div>
      {!canShare && (
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          O compartilhamento direto de arquivos não está disponível neste navegador. “Mensagem no WhatsApp” baixa o PDF e abre a conversa
          com o cliente para você anexar o arquivo.
        </p>
      )}
      {canShare && <p className="mt-2 text-xs text-ink-muted">Em “Compartilhar PDF”, escolha o WhatsApp e o contato do cliente.</p>}
      {notice && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900" role="status">
          {notice}
        </p>
      )}

      <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wider text-ink-soft">Documento</p>
      <div className="grid grid-cols-3 gap-2.5">
        <button type="button" className={btn} onClick={onView}>
          <Eye className="h-5 w-5" aria-hidden="true" />
          Visualizar
        </button>
        <button type="button" className={btn} onClick={() => downloadBlob(blob, file.name)}>
          <Download className="h-5 w-5" aria-hidden="true" />
          Baixar PDF
        </button>
        <button type="button" className={btn} onClick={() => printPdf(url)}>
          <Printer className="h-5 w-5" aria-hidden="true" />
          Imprimir
        </button>
      </div>

      <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wider text-ink-soft">Próximos passos</p>
      <div className="grid grid-cols-3 gap-2.5">
        <button type="button" className={btn} onClick={onEdit}>
          <Pencil className="h-5 w-5" aria-hidden="true" />
          Editar OS
        </button>
        <button type="button" className={btn} onClick={onDuplicate}>
          <Copy className="h-5 w-5" aria-hidden="true" />
          Duplicar OS
        </button>
        <button type="button" className={btn} onClick={onNew}>
          <FilePlus2 className="h-5 w-5" aria-hidden="true" />
          Nova OS
        </button>
      </div>
    </Dialog>
  );
}
