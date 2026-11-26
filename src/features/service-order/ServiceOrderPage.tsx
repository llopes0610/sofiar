import { useCallback, useEffect, useRef, useState } from 'react';
import { FormProvider, useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eraser, Eye, FileDown, FileJson, FilePlus2, FileUp, Info, Loader2, LogOut, RotateCcw, ShieldAlert } from 'lucide-react';
import { LogoSymbol } from '@/components/brand/Logo';
import { serviceOrderSchema, OS_STATUS, type ServiceOrder } from './schemas/serviceOrder';
import { duplicateServiceOrder, emptyServiceOrder } from './utils/factory';
import { pdfFileName } from './utils/id';
import { formatBRL } from './utils/money';
import { useDraft } from './hooks/useDraft';
import { exportServiceOrderJson, importServiceOrderJson } from './services/json';
import { ClientSection, EquipmentSection, IdentificationSection, ReportSection, ServicesSection } from './components/SectionsMain';
import { PaymentSection, PhotosSection, SignaturesSection, ValuesSection, WarrantySection, useTotals } from './components/SectionsFinance';
import { ConfirmDialog, Dialog } from './components/Dialog';
import { ResultDialog, type PdfResult } from './components/ResultDialog';

const sections = [
  ['os-identificacao', 'Identificação'],
  ['os-cliente', 'Cliente'],
  ['os-equipamentos', 'Equipamentos'],
  ['os-servicos', 'Serviços'],
  ['os-diagnostico', 'Diagnóstico'],
  ['os-valores', 'Valores'],
  ['os-pagamento', 'Pagamento'],
  ['os-garantia', 'Garantia'],
  ['os-fotos', 'Fotos'],
  ['os-assinaturas', 'Assinaturas'],
] as const;

type Confirm = null | { title: string; message: string; label: string; danger?: boolean; action: () => void };

const loadPdf = () => import('./services/pdf');

function countErrors(errors: FieldErrors): number {
  let n = 0;
  const walk = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    if ('message' in o && typeof (o as { message?: unknown }).message === 'string') n++;
    for (const [k, v] of Object.entries(o)) if (k !== 'ref') walk(v);
  };
  walk(errors);
  return n;
}

function Summary({ onGenerate, busy }: { onGenerate: () => void; busy: boolean }) {
  const totals = useTotals();
  const [number, status, client, equipments] = useWatch<ServiceOrder, ['number', 'status', 'client.name', 'equipments']>({
    name: ['number', 'status', 'client.name', 'equipments'],
  });
  const qty = (equipments ?? []).reduce((s, e) => s + (Number(e?.quantity) || 0), 0);
  return (
    <div className="rounded-3xl bg-navy p-6 text-white shadow-lift">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky">Resumo da OS</p>
      <p className="mt-2 break-all font-mono text-lg font-bold">{number || '—'}</p>
      <dl className="mt-5 space-y-2.5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-400">Status</dt>
          <dd className="text-right font-semibold">{OS_STATUS[status as keyof typeof OS_STATUS] ?? '—'}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-400">Cliente</dt>
          <dd className="truncate text-right font-semibold">{client || '—'}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-400">Equipamentos</dt>
          <dd className="font-semibold">{qty}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-400">Subtotal</dt>
          <dd className="tabular-nums">{formatBRL(totals.subtotalCents)}</dd>
        </div>
        {totals.discountCents > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Desconto</dt>
            <dd className="tabular-nums">- {formatBRL(totals.discountCents)}</dd>
          </div>
        )}
        {totals.surchargeCents > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-slate-400">Acréscimos</dt>
            <dd className="tabular-nums">+ {formatBRL(totals.surchargeCents)}</dd>
          </div>
        )}
      </dl>
      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-xs text-slate-400">Valor final</p>
        <p className="text-3xl font-extrabold tabular-nums text-sky">{formatBRL(totals.totalCents)}</p>
        <p className="mt-1 text-xs text-slate-400">
          Pago {formatBRL(totals.paidCents)} · Saldo {formatBRL(totals.balanceCents)}
        </p>
      </div>
      <button
        type="button"
        onClick={onGenerate}
        disabled={busy}
        className="mt-6 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-sky font-extrabold text-navy transition hover:bg-sky-300 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <FileDown className="h-5 w-5" aria-hidden="true" />}
        Gerar PDF
      </button>
    </div>
  );
}

function MobileBar({ onGenerate, busy }: { onGenerate: () => void; busy: boolean }) {
  const totals = useTotals();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[0.7rem] font-bold uppercase tracking-wider text-ink-soft">Total</p>
          <p className="truncate text-xl font-extrabold tabular-nums text-navy">{formatBRL(totals.totalCents)}</p>
        </div>
        <button
          type="button"
          onClick={onGenerate}
          disabled={busy}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-brand px-6 font-extrabold text-white disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <FileDown className="h-5 w-5" aria-hidden="true" />}
          Gerar PDF
        </button>
      </div>
    </div>
  );
}

export default function ServiceOrderPage() {
  const methods = useForm<ServiceOrder>({
    resolver: zodResolver(serviceOrderSchema),
    defaultValues: emptyServiceOrder(),
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });
  const [formKey, setFormKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PdfResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'error' | 'info' } | null>(null);
  const draft = useDraft();
  const importRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);

  // Pré-carrega o gerador de PDF e o logotipo: após isso, o PDF funciona mesmo sem conexão.
  useEffect(() => {
    const t = window.setTimeout(() => loadPdf().then((m) => m.preloadPdfAssets()), 1200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const sub = methods.watch((values) => draft.save(values as ServiceOrder));
    return () => sub.unsubscribe();
  }, [methods, draft.save]);

  // Aviso ao sair da página com dados preenchidos.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (methods.formState.isDirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [methods]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const resetTo = useCallback(
    (os: ServiceOrder) => {
      methods.reset(os);
      setFormKey((k) => k + 1);
      setResult(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [methods],
  );

  const ask = (c: NonNullable<Confirm>) => (methods.formState.isDirty ? setConfirm(c) : c.action());

  const newOs = () =>
    ask({
      title: 'Criar nova OS?',
      message: 'Os dados preenchidos nesta OS serão descartados. Se precisar, gere o PDF ou exporte o JSON antes.',
      label: 'Criar nova OS',
      danger: true,
      action: () => {
        draft.clear();
        resetTo(emptyServiceOrder());
      },
    });

  const clearForm = () =>
    ask({
      title: 'Limpar formulário?',
      message: 'Todos os campos serão apagados, mantendo o número da OS, as datas e o técnico.',
      label: 'Limpar',
      danger: true,
      action: () => {
        const v = methods.getValues();
        draft.clear();
        resetTo({ ...emptyServiceOrder(), number: v.number, issueDate: v.issueDate, serviceDate: v.serviceDate, technician: v.technician });
      },
    });

  const generate = useCallback(
    async (mode: 'result' | 'preview') => {
      await methods.handleSubmit(
        async (data) => {
          setBusy(true);
          try {
            const { buildServiceOrderPdf } = await loadPdf();
            const blob = await buildServiceOrderPdf(data);
            const name = pdfFileName(data.number);
            const file = new File([blob], name, { type: 'application/pdf' });
            if (urlRef.current) URL.revokeObjectURL(urlRef.current);
            const url = URL.createObjectURL(blob);
            urlRef.current = url;
            setResult({ blob, file, url, os: data });
            if (mode === 'preview') openViewer(url);
          } catch (err) {
            console.error(err);
            setToast({ text: 'Não foi possível gerar o PDF. Tente novamente.', tone: 'error' });
          } finally {
            setBusy(false);
          }
        },
        (errors) => {
          const n = countErrors(errors);
          setToast({ text: `Revise ${n} ${n === 1 ? 'campo destacado' : 'campos destacados'} antes de gerar o PDF.`, tone: 'error' });
        },
      )();
    },
    [methods],
  );

  const openViewer = (url: string) => {
    const inlineOk = typeof navigator !== 'undefined' && navigator.pdfViewerEnabled && window.matchMedia('(min-width: 768px)').matches;
    if (inlineOk) setPreview(url);
    else window.open(url, '_blank', 'noopener');
  };

  const onImport = async (file?: File) => {
    if (!file) return;
    const r = await importServiceOrderJson(file);
    if (importRef.current) importRef.current.value = '';
    if (!r.ok) return setToast({ text: r.error, tone: 'error' });
    ask({
      title: 'Importar OS?',
      message: 'O formulário atual será substituído pelo conteúdo do arquivo.',
      label: 'Importar',
      action: () => {
        resetTo(r.data);
        setToast({ text: r.incomplete ? 'OS importada. Complete os campos obrigatórios.' : 'OS importada com sucesso.', tone: 'info' });
      },
    });
  };

  return (
    <FormProvider {...methods}>
      <div className="min-h-screen bg-mist pb-28 lg:pb-12">
        {/* Cabeçalho administrativo */}
        <header className="sticky top-0 z-40 bg-navy text-white shadow-[0_1px_0_rgba(255,255,255,0.06)]">
          <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <LogoSymbol tone="dark" className="h-9 w-9 shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[0.95rem] font-extrabold">Sofiar Refrigeração</p>
                <p className="truncate text-xs font-semibold text-sky">Ordem de Serviço · uso interno</p>
              </div>
            </div>
            <nav aria-label="Ações da OS" className="flex items-center gap-1 sm:gap-2">
              {[
                { label: 'Nova OS', icon: FilePlus2, onClick: newOs },
                { label: 'Visualizar PDF', icon: Eye, onClick: () => generate('preview') },
                { label: 'Limpar formulário', icon: Eraser, onClick: clearForm },
              ].map(({ label, icon: Icon, onClick }) => (
                <button
                  key={label}
                  type="button"
                  onClick={onClick}
                  disabled={busy}
                  className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2.5 text-sm font-bold text-slate-200 transition hover:bg-white/10 hover:text-white disabled:opacity-50 sm:px-3.5"
                  aria-label={label}
                  title={label}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </header>

        <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6">
          {draft.pending && (
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between" role="status">
              <p className="flex items-start gap-2.5 text-sm text-navy">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  Há um rascunho desta sessão (OS <strong className="font-mono">{draft.pending.number}</strong>
                  {draft.pending.client?.name ? ` · ${draft.pending.client.name}` : ''}). CPF/CNPJ, fotos e assinaturas não são guardados.
                </span>
              </p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  className="min-h-[42px] rounded-xl bg-brand px-4 text-sm font-bold text-white"
                  onClick={() => {
                    const p = draft.pending!;
                    draft.accept();
                    resetTo({ ...emptyServiceOrder(), ...p });
                  }}
                >
                  Restaurar
                </button>
                <button type="button" className="min-h-[42px] rounded-xl px-4 text-sm font-bold text-ink-muted hover:bg-white" onClick={draft.dismiss}>
                  Descartar
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <form
              key={formKey}
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                generate('result');
              }}
              className="space-y-5"
              aria-label="Formulário da ordem de serviço"
            >
              <p className="text-sm text-ink-muted">
                Campos com <span className="font-bold text-red-500">*</span> são obrigatórios.
              </p>
              <IdentificationSection />
              <ClientSection />
              <EquipmentSection />
              <ServicesSection />
              <ReportSection />
              <ValuesSection />
              <PaymentSection />
              <WarrantySection />
              <PhotosSection />
              <SignaturesSection />
              <button
                type="submit"
                disabled={busy}
                className="hidden min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-brand text-base font-extrabold text-white hover:bg-brand-600 disabled:opacity-60 lg:inline-flex"
              >
                <FileDown className="h-5 w-5" aria-hidden="true" />
                Gerar PDF da ordem de serviço
              </button>
            </form>

            <aside className="space-y-4 lg:sticky lg:top-[88px]" aria-label="Resumo e ferramentas">
              <div className="hidden lg:block">
                <Summary onGenerate={() => generate('result')} busy={busy} />
              </div>

              <nav aria-label="Seções do formulário" className="hidden rounded-3xl bg-white p-4 shadow-soft lg:block">
                <ul className="grid grid-cols-2 gap-1">
                  {sections.map(([id, label], i) => (
                    <li key={id}>
                      <a href={`#${id}`} className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink-muted hover:bg-mist hover:text-navy">
                        <span className="text-xs font-bold text-brand">{i + 1}</span>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="rounded-3xl bg-white p-5 shadow-soft">
                <p className="flex items-center gap-2 text-sm font-extrabold text-navy">
                  <FileJson className="h-4 w-4 text-brand" aria-hidden="true" />
                  Arquivo da OS (JSON)
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Para editar depois em outro momento. Atenção: o arquivo pode conter dados pessoais do cliente, fotos e assinaturas — guarde-o com
                  cuidado.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => exportServiceOrderJson(methods.getValues())}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 text-sm font-bold text-navy hover:border-brand hover:text-brand"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    Exportar
                  </button>
                  <button
                    type="button"
                    onClick={() => importRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 text-sm font-bold text-navy hover:border-brand hover:text-brand"
                  >
                    <FileUp className="h-4 w-4" aria-hidden="true" />
                    Importar
                  </button>
                  <input ref={importRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onImport(e.target.files?.[0])} />
                </div>
              </div>

              <div className="space-y-3 rounded-3xl bg-white p-5 text-xs leading-relaxed text-ink-muted shadow-soft">
                <p className="flex gap-2">
                  <Info className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>
                    Tudo é processado neste aparelho. Não há banco de dados nem histórico de clientes.{' '}
                    {draft.savedAt ? `Rascunho da sessão salvo às ${draft.savedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} (sem CPF/CNPJ, fotos e assinaturas).` : ''}
                  </span>
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <button type="button" className="font-bold text-brand hover:underline" onClick={draft.clear}>
                    Apagar rascunho salvo
                  </button>
                  <a href="/os/sair" className="inline-flex items-center gap-1 font-bold text-ink-muted hover:text-navy">
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Encerrar sessão
                  </a>
                </div>
                <p className="flex gap-2 border-t border-slate-100 pt-3">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                  <span>Ferramenta interna. Não compartilhe este endereço. O documento gerado não é nota fiscal.</span>
                </p>
              </div>
            </aside>
          </div>
        </div>

        <MobileBar onGenerate={() => generate('result')} busy={busy} />

        {toast && (
          <div
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className={`fixed inset-x-4 bottom-28 z-50 mx-auto max-w-md rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-lift lg:bottom-8 ${
              toast.tone === 'error' ? 'bg-red-600 text-white' : 'bg-navy text-white'
            }`}
          >
            {toast.text}
          </div>
        )}

        <ResultDialog
          result={preview ? null : result}
          onClose={() => setResult(null)}
          onEdit={() => setResult(null)}
          onView={() => result && openViewer(result.url)}
          onDuplicate={() => {
            if (!result) return;
            resetTo(duplicateServiceOrder(result.os));
            setToast({ text: 'OS duplicada com novo número. Revise os dados.', tone: 'info' });
          }}
          onNew={() => {
            setResult(null);
            newOs();
          }}
        />

        <Dialog open={!!preview} onClose={() => setPreview(null)} title="Visualização do PDF" size="full">
          {preview && <iframe src={preview} title="Pré-visualização da ordem de serviço" className="h-[75dvh] w-full rounded-xl border border-slate-200" />}
        </Dialog>

        <ConfirmDialog
          open={!!confirm}
          title={confirm?.title ?? ''}
          message={confirm?.message ?? ''}
          confirmLabel={confirm?.label ?? 'Confirmar'}
          danger={confirm?.danger}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            confirm?.action();
            setConfirm(null);
          }}
        />
      </div>
    </FormProvider>
  );
}
