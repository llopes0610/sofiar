import { useMemo, useRef, useState } from 'react';
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { Camera, CreditCard, ImagePlus, PenLine, Plus, Receipt, ShieldCheck, Trash2 } from 'lucide-react';
import { PAYMENT_METHODS, PAYMENT_STATUS, PHOTO_CATEGORIES, type OsPhoto, type ServiceOrder } from '../schemas/serviceOrder';
import { Field, FormSection, Input, MoneyInput, Select, SmallButton, Textarea } from './fields';
import { SignaturePad } from './SignaturePad';
import { computeTotals, formatBRL, lineTotalCents, percentToBasisPoints, suggestPaymentStatus } from '../utils/money';
import { newLineItem } from '../utils/factory';
import { uid } from '../utils/id';
import { compressImage } from '../services/images';

export function useTotals() {
  const { control } = useFormContext<ServiceOrder>();
  const [items, discount, surchargeCents, paidCents] = useWatch({ control, name: ['items', 'discount', 'surchargeCents', 'payment.paidCents'] });
  return useMemo(
    () =>
      computeTotals({
        items: (items ?? []).map((i) => ({ quantity: Number(i?.quantity) || 0, unitCents: Number(i?.unitCents) || 0 })),
        discount: discount ?? { type: 'amount', value: 0 },
        surchargeCents: surchargeCents ?? 0,
        paidCents: paidCents ?? 0,
      }),
    [items, discount, surchargeCents, paidCents],
  );
}

const ITEM_SUGGESTIONS = ['Mão de obra', 'Instalação', 'Higienização completa', 'Manutenção preventiva', 'Visita técnica', 'Avaliação técnica', 'Tubulação de cobre (m)', 'Carga de gás refrigerante', 'Capacitor', 'Suporte para condensadora', 'Material elétrico'];

function LineTotal({ index }: { index: number }) {
  const { control } = useFormContext<ServiceOrder>();
  const [q, u] = useWatch({ control, name: [`items.${index}.quantity`, `items.${index}.unitCents`] });
  return <>{formatBRL(lineTotalCents(Number(q) || 0, Number(u) || 0))}</>;
}

function PercentInput({ value, onChange, id }: { value: number; onChange: (bp: number) => void; id?: string }) {
  const [text, setText] = useState(() => (value ? (value / 100).toLocaleString('pt-BR') : ''));
  return (
    <div className="relative">
      <Input
        id={id}
        inputMode="decimal"
        value={text}
        className="pr-9 text-right tabular-nums"
        placeholder="0"
        onChange={(e) => {
          const v = e.target.value.replace(/[^\d,]/g, '').replace(/(,.*),/g, '$1');
          setText(v);
          onChange(percentToBasisPoints(v));
        }}
      />
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-bold text-ink-muted">%</span>
    </div>
  );
}

export function ValuesSection() {
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  const { fields, append, remove } = useFieldArray({ control, name: 'items', keyName: 'key' });
  const discountType = useWatch({ control, name: 'discount.type' });
  const totals = useTotals();

  return (
    <FormSection id="os-valores" step={6} title="Valores" description="Serviços e materiais. Cálculos em centavos, sem arredondamentos indevidos." icon={Receipt}>
      <datalist id="item-suggestions">
        {ITEM_SUGGESTIONS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <div className="hidden grid-cols-[1fr_88px_140px_120px_44px] gap-3 px-1 pb-2 text-xs font-bold uppercase tracking-wider text-ink-soft md:grid">
        <span>Descrição</span>
        <span className="text-center">Qtd.</span>
        <span className="text-right">Valor unit.</span>
        <span className="text-right">Total</span>
        <span />
      </div>
      <ol className="space-y-3">
        {fields.map((f, i) => {
          const e = errors.items?.[i];
          return (
            <li key={f.key} className="grid grid-cols-[1fr_1fr] gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 md:grid-cols-[1fr_88px_140px_120px_44px] md:items-start md:border-0 md:bg-transparent md:p-0">
              <Field label="Descrição" required error={e?.description?.message} className="col-span-2 md:col-span-1 [&>label]:md:sr-only">
                {(a) => <Input {...a} {...register(`items.${i}.description`)} list="item-suggestions" autoComplete="off" placeholder="Serviço ou material" />}
              </Field>
              <Field label="Quantidade" required error={e?.quantity?.message} className="[&>label]:md:sr-only">
                {(a) => <Input {...a} type="number" min={0.01} step={0.01} inputMode="decimal" className="text-center" {...register(`items.${i}.quantity`, { valueAsNumber: true })} />}
              </Field>
              <Field label="Valor unitário" error={e?.unitCents?.message} className="[&>label]:md:sr-only">
                {(a) => <Controller control={control} name={`items.${i}.unitCents`} render={({ field }) => <MoneyInput {...a} value={field.value} onChange={field.onChange} onBlur={field.onBlur} ref={field.ref} />} />}
              </Field>
              <div className="flex items-center justify-between md:block md:pt-3 md:text-right">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-soft md:hidden">Total</span>
                <span className="font-extrabold tabular-nums text-navy">
                  <LineTotal index={i} />
                </span>
              </div>
              <div className="flex justify-end md:block">
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={fields.length === 1}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-red-600 hover:bg-red-50 disabled:opacity-30"
                  aria-label={`Remover item ${i + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <SmallButton icon={Plus} tone="primary" className="mt-4 w-full sm:w-auto" onClick={() => append(newLineItem())}>
        Adicionar item
      </SmallButton>

      <div className="mt-8 grid gap-6 border-t border-slate-100 pt-6 md:grid-cols-2">
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-1.5 text-[0.82rem] font-bold text-navy">Desconto</legend>
            <div className="flex gap-2">
              <div className="flex shrink-0 rounded-xl border border-slate-300 p-1" role="radiogroup" aria-label="Tipo de desconto">
                {(['amount', 'percent'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={discountType === t}
                    onClick={() => setValue('discount', { type: t, value: 0 }, { shouldDirty: true })}
                    className={`min-h-[40px] min-w-[44px] rounded-lg px-3 text-sm font-bold ${discountType === t ? 'bg-navy text-white' : 'text-ink-muted'}`}
                  >
                    {t === 'amount' ? 'R$' : '%'}
                  </button>
                ))}
              </div>
              <Controller
                control={control}
                name="discount.value"
                render={({ field }) =>
                  discountType === 'percent' ? (
                    <PercentInput key="p" value={field.value} onChange={field.onChange} />
                  ) : (
                    <MoneyInput key="a" aria-label="Desconto em reais" value={field.value} onChange={field.onChange} />
                  )
                }
              />
            </div>
          </fieldset>
          <Field label="Acréscimos" hint="Ex.: taxa de deslocamento, material extra.">
            {(a) => <Controller control={control} name="surchargeCents" render={({ field }) => <MoneyInput {...a} value={field.value} onChange={field.onChange} />} />}
          </Field>
        </div>

        <dl className="space-y-2.5 rounded-2xl bg-navy p-5 text-sm text-slate-300">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums text-white">{formatBRL(totals.subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Desconto</dt>
            <dd className="tabular-nums text-white">- {formatBRL(totals.discountCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Acréscimos</dt>
            <dd className="tabular-nums text-white">+ {formatBRL(totals.surchargeCents)}</dd>
          </div>
          <div className="flex items-end justify-between border-t border-white/10 pt-3">
            <dt className="font-bold text-white">Valor final</dt>
            <dd className="text-2xl font-extrabold tabular-nums text-sky" aria-live="polite">
              {formatBRL(totals.totalCents)}
            </dd>
          </div>
        </dl>
      </div>
    </FormSection>
  );
}

export function PaymentSection() {
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  const totals = useTotals();
  const status = useWatch({ control, name: 'payment.status' });
  const suggestion = suggestPaymentStatus(totals.totalCents, totals.paidCents);

  return (
    <FormSection id="os-pagamento" step={7} title="Pagamento" icon={CreditCard}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Forma de pagamento" error={errors.payment?.method?.message}>
          {(a) => (
            <Select {...a} {...register('payment.method')}>
              <option value="">A definir</option>
              {Object.entries(PAYMENT_METHODS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          label="Situação do pagamento"
          error={errors.payment?.status?.message}
          hint={
            status !== suggestion && totals.totalCents > 0 ? (
              <button type="button" className="font-bold text-brand underline" onClick={() => setValue('payment.status', suggestion, { shouldDirty: true })}>
                Pelos valores, a situação é “{PAYMENT_STATUS[suggestion]}”. Aplicar
              </button>
            ) : undefined
          }
        >
          {(a) => (
            <Select {...a} {...register('payment.status')}>
              {Object.entries(PAYMENT_STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Valor pago" error={errors.payment?.paidCents?.message}>
          {(a) => <Controller control={control} name="payment.paidCents" render={({ field }) => <MoneyInput {...a} value={field.value} onChange={field.onChange} />} />}
        </Field>
        <div className="flex flex-col justify-end">
          <div className="flex min-h-[50px] items-center justify-between rounded-xl bg-mist px-4">
            <span className="text-sm font-bold text-ink-muted">{totals.overpaidCents ? 'Troco / crédito' : 'Saldo restante'}</span>
            <span className={`text-lg font-extrabold tabular-nums ${totals.balanceCents ? 'text-amber-600' : 'text-emerald-600'}`}>
              {formatBRL(totals.overpaidCents || totals.balanceCents)}
            </span>
          </div>
        </div>
        <Field label="Observações do pagamento" className="sm:col-span-2">
          {(a) => <Input {...a} {...register('payment.notes')} placeholder="Ex.: restante na conclusão do serviço" />}
        </Field>
      </div>
    </FormSection>
  );
}

export function WarrantySection() {
  const { register } = useFormContext<ServiceOrder>();
  return (
    <FormSection
      id="os-garantia"
      step={8}
      title="Garantia"
      description="Preencha somente o que foi combinado com o cliente. Nada é preenchido automaticamente."
      icon={ShieldCheck}
    >
      <div className="grid gap-4">
        <Field label="Prazo de garantia informado">{(a) => <Input {...a} {...register('warranty.term')} placeholder="Ex.: conforme combinado com o cliente" />}</Field>
        <Field label="Condições da garantia">{(a) => <Textarea {...a} rows={3} {...register('warranty.conditions')} />}</Field>
        <Field label="Observações">{(a) => <Textarea {...a} rows={2} {...register('warranty.notes')} />}</Field>
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          Os termos não podem restringir os direitos garantidos pelo Código de Defesa do Consumidor. O PDF inclui essa ressalva quando houver
          garantia informada.
        </p>
      </div>
    </FormSection>
  );
}

export function PhotosSection() {
  const {
    control,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  const { fields, append, remove, update } = useFieldArray({ control, name: 'photos', keyName: 'key' });
  const [category, setCategory] = useState<OsPhoto['category']>('antes');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const MAX = 12;

  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setError('');
    setBusy(true);
    try {
      const files = Array.from(list).slice(0, MAX - fields.length);
      for (const file of files) {
        const img = await compressImage(file);
        append({ id: uid(), category, caption: '', ...img });
      }
      if (list.length > files.length) setError(`Limite de ${MAX} fotos por OS.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível processar a imagem.');
    } finally {
      setBusy(false);
      if (cameraRef.current) cameraRef.current.value = '';
      if (galleryRef.current) galleryRef.current.value = '';
    }
  };

  return (
    <FormSection
      id="os-fotos"
      step={9}
      title="Registro fotográfico"
      description="As fotos são comprimidas no próprio aparelho e não são enviadas a servidores."
      icon={Camera}
      aside={<span className="rounded-full bg-mist px-3 py-1 text-xs font-bold text-ink-muted">{fields.length}/{MAX}</span>}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label="Categoria das próximas fotos" className="sm:w-64">
          {(a) => (
            <Select {...a} value={category} onChange={(e) => setCategory(e.target.value as OsPhoto['category'])}>
              {Object.entries(PHOTO_CATEGORIES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="grid flex-1 grid-cols-2 gap-2">
          <SmallButton icon={Camera} tone="primary" disabled={busy || fields.length >= MAX} onClick={() => cameraRef.current?.click()} className="!min-h-[50px]">
            Câmera
          </SmallButton>
          <SmallButton icon={ImagePlus} disabled={busy || fields.length >= MAX} onClick={() => galleryRef.current?.click()} className="!min-h-[50px]">
            Galeria
          </SmallButton>
        </div>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onFiles(e.target.files)} />
        <input ref={galleryRef} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onFiles(e.target.files)} />
      </div>
      {busy && (
        <p className="mt-3 text-sm font-semibold text-brand" role="status">
          Comprimindo imagens…
        </p>
      )}
      {(error || errors.photos?.message) && (
        <p className="mt-3 text-sm font-semibold text-red-600" role="alert">
          {error || errors.photos?.message}
        </p>
      )}
      {fields.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {fields.map((ph, i) => (
            <li key={ph.key} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="relative">
                <img src={ph.dataUrl} alt={`Foto ${i + 1}: ${PHOTO_CATEGORIES[ph.category]}`} className="aspect-[4/3] w-full object-cover" />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-600 shadow"
                  aria-label={`Remover foto ${i + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2 p-2.5">
                <select
                  aria-label={`Categoria da foto ${i + 1}`}
                  value={ph.category}
                  onChange={(e) => update(i, { ...ph, category: e.target.value as OsPhoto['category'] })}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold text-navy"
                >
                  {Object.entries(PHOTO_CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <input
                  aria-label={`Legenda da foto ${i + 1}`}
                  defaultValue={ph.caption}
                  maxLength={120}
                  onBlur={(e) => update(i, { ...ph, caption: e.target.value })}
                  placeholder="Legenda (opcional)"
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </FormSection>
  );
}

export function SignaturesSection() {
  const { control, register } = useFormContext<ServiceOrder>();
  return (
    <FormSection
      id="os-assinaturas"
      step={10}
      title="Assinaturas"
      description="Opcionais. Assinatura manuscrita em tela — não é assinatura digital certificada."
      icon={PenLine}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <Controller control={control} name="signatures.client" render={({ field }) => <SignaturePad label="Assinatura do cliente" value={field.value} onChange={field.onChange} />} />
          <Field label="Nome de quem assinou" hint="Se vazio, usa o nome do cliente.">
            {(a) => <Input {...a} {...register('signatures.clientName')} autoComplete="off" />}
          </Field>
        </div>
        <Controller control={control} name="signatures.technician" render={({ field }) => <SignaturePad label="Assinatura do técnico" value={field.value} onChange={field.onChange} />} />
      </div>
    </FormSection>
  );
}
