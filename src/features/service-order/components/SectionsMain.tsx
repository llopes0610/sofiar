import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { ClipboardList, Copy, Plus, Stethoscope, Trash2, UserRound, Wind, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { EQUIPMENT_TYPES, OS_STATUS, STANDARD_SERVICES, VOLTAGES, type ServiceOrder } from '../schemas/serviceOrder';
import { Field, FormSection, Input, Select, SmallButton, Textarea } from './fields';
import { maskCep, maskCpfCnpj, maskPhone } from '../utils/masks';
import { generateOsNumber } from '../utils/id';
import { newEquipment } from '../utils/factory';
import { uid } from '../utils/id';

export function IdentificationSection() {
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  return (
    <FormSection id="os-identificacao" step={1} title="Identificação da OS" description="Número, datas, técnico e status." icon={ClipboardList}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Número da OS" required error={errors.number?.message} hint="Gerado automaticamente. Pode ser alterado.">
          {(a) => (
            <div className="flex gap-2">
              <Input {...a} {...register('number')} autoComplete="off" className="font-mono uppercase" />
              <button
                type="button"
                onClick={() => setValue('number', generateOsNumber(), { shouldDirty: true, shouldValidate: true })}
                className="shrink-0 rounded-xl border border-slate-300 px-3 text-sm font-bold text-navy hover:border-brand hover:text-brand"
                aria-label="Gerar novo número"
                title="Gerar novo número"
              >
                Novo
              </button>
            </div>
          )}
        </Field>
        <Field label="Status" required error={errors.status?.message}>
          {(a) => (
            <Select {...a} {...register('status')}>
              {Object.entries(OS_STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Data de emissão" required error={errors.issueDate?.message}>
          {(a) => <Input {...a} type="date" {...register('issueDate')} />}
        </Field>
        <Field label="Data do atendimento" required error={errors.serviceDate?.message}>
          {(a) => <Input {...a} type="date" {...register('serviceDate')} />}
        </Field>
        <Field label="Nome do técnico" required error={errors.technician?.message} className="sm:col-span-2">
          {(a) => <Input {...a} {...register('technician')} autoComplete="name" placeholder="Quem realizou o atendimento" />}
        </Field>
      </div>
    </FormSection>
  );
}

export function ClientSection() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  const e = errors.client;
  return (
    <FormSection id="os-cliente" step={2} title="Dados do cliente" description="Não é necessário cadastro prévio." icon={UserRound}>
      <div className="grid gap-4 sm:grid-cols-6">
        <Field label="Nome completo ou razão social" required error={e?.name?.message} className="sm:col-span-6">
          {(a) => <Input {...a} {...register('client.name')} autoComplete="off" />}
        </Field>
        <Field label="Telefone / WhatsApp" required error={e?.phone?.message} className="sm:col-span-3">
          {(a) => (
            <Controller
              control={control}
              name="client.phone"
              render={({ field }) => (
                <Input {...a} {...field} onChange={(ev) => field.onChange(maskPhone(ev.target.value))} type="tel" inputMode="tel" autoComplete="off" placeholder="(13) 90000-0000" />
              )}
            />
          )}
        </Field>
        <Field label="CPF ou CNPJ" error={e?.document?.message} hint="Opcional. Não é salvo no rascunho." className="sm:col-span-3">
          {(a) => (
            <Controller
              control={control}
              name="client.document"
              render={({ field }) => <Input {...a} {...field} onChange={(ev) => field.onChange(maskCpfCnpj(ev.target.value))} inputMode="numeric" autoComplete="off" />}
            />
          )}
        </Field>
        <Field label="E-mail" error={e?.email?.message} hint="Opcional." className="sm:col-span-6">
          {(a) => <Input {...a} {...register('client.email')} type="email" inputMode="email" autoComplete="off" />}
        </Field>
        <Field label="Endereço" required error={e?.street?.message} className="sm:col-span-4">
          {(a) => <Input {...a} {...register('client.street')} autoComplete="off" placeholder="Rua, avenida..." />}
        </Field>
        <Field label="Número" required error={e?.number?.message} className="sm:col-span-2">
          {(a) => <Input {...a} {...register('client.number')} autoComplete="off" placeholder="Nº ou S/N" />}
        </Field>
        <Field label="Complemento" error={e?.complement?.message} className="sm:col-span-3">
          {(a) => <Input {...a} {...register('client.complement')} autoComplete="off" placeholder="Apto, bloco..." />}
        </Field>
        <Field label="Bairro" required error={e?.district?.message} className="sm:col-span-3">
          {(a) => <Input {...a} {...register('client.district')} autoComplete="off" />}
        </Field>
        <Field label="Cidade" required error={e?.city?.message} className="sm:col-span-4">
          {(a) => <Input {...a} {...register('client.city')} autoComplete="off" />}
        </Field>
        <Field label="CEP" error={e?.cep?.message} hint="Opcional." className="sm:col-span-2">
          {(a) => (
            <Controller
              control={control}
              name="client.cep"
              render={({ field }) => <Input {...a} {...field} onChange={(ev) => field.onChange(maskCep(ev.target.value))} inputMode="numeric" autoComplete="off" />}
            />
          )}
        </Field>
      </div>
    </FormSection>
  );
}

export function EquipmentSection() {
  const {
    register,
    control,
    getValues,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  const { fields, append, remove } = useFieldArray({ control, name: 'equipments', keyName: 'key' });

  return (
    <FormSection
      id="os-equipamentos"
      step={3}
      title="Equipamentos"
      description="Adicione um ou mais equipamentos atendidos."
      icon={Wind}
      aside={<span className="rounded-full bg-mist px-3 py-1 text-xs font-bold text-ink-muted">{fields.length}</span>}
    >
      <datalist id="equip-types">
        {EQUIPMENT_TYPES.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <datalist id="equip-brands">
        {['Daikin', 'Fujitsu', 'Samsung', 'LG', 'Midea', 'Springer', 'Carrier', 'Electrolux', 'Gree', 'Elgin', 'Philco', 'Komeco', 'Consul', 'TCL', 'Agratto'].map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <datalist id="equip-btus">
        {['7.000', '9.000', '12.000', '18.000', '22.000', '24.000', '30.000', '36.000', '48.000', '57.000', '60.000'].map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <ol className="space-y-4">
        {fields.map((f, i) => {
          const e = errors.equipments?.[i];
          return (
            <li key={f.key} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-extrabold text-navy">Equipamento {i + 1}</p>
                <div className="flex gap-1">
                  <SmallButton icon={Copy} onClick={() => append({ ...getValues(`equipments.${i}`), id: uid(), serial: '' })} aria-label={`Duplicar equipamento ${i + 1}`} className="!min-h-[40px] !border-transparent !bg-transparent">
                    <span className="hidden sm:inline">Duplicar</span>
                  </SmallButton>
                  {fields.length > 1 && (
                    <SmallButton icon={Trash2} tone="danger" onClick={() => remove(i)} aria-label={`Remover equipamento ${i + 1}`} className="!min-h-[40px]">
                      <span className="hidden sm:inline">Remover</span>
                    </SmallButton>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                <Field label="Tipo" required error={e?.type?.message} className="col-span-2 sm:col-span-3">
                  {(a) => <Input {...a} {...register(`equipments.${i}.type`)} list="equip-types" autoComplete="off" placeholder="Split hi-wall" />}
                </Field>
                <Field label="Marca" error={e?.brand?.message} className="col-span-2 sm:col-span-3">
                  {(a) => <Input {...a} {...register(`equipments.${i}.brand`)} list="equip-brands" autoComplete="off" />}
                </Field>
                <Field label="Modelo" error={e?.model?.message} className="col-span-2 sm:col-span-3">
                  {(a) => <Input {...a} {...register(`equipments.${i}.model`)} autoComplete="off" />}
                </Field>
                <Field label="Nº de série" hint="Opcional." error={e?.serial?.message} className="col-span-2 sm:col-span-3">
                  {(a) => <Input {...a} {...register(`equipments.${i}.serial`)} autoComplete="off" />}
                </Field>
                <Field label="Capacidade (BTUs)" error={e?.btus?.message} className="col-span-1 sm:col-span-2">
                  {(a) => <Input {...a} {...register(`equipments.${i}.btus`)} list="equip-btus" inputMode="numeric" autoComplete="off" />}
                </Field>
                <Field label="Tensão" error={e?.voltage?.message} className="col-span-1 sm:col-span-2">
                  {(a) => (
                    <Select {...a} {...register(`equipments.${i}.voltage`)}>
                      <option value="">—</option>
                      {VOLTAGES.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Quantidade" required error={e?.quantity?.message} className="col-span-2 sm:col-span-2">
                  {(a) => <Input {...a} type="number" min={1} step={1} inputMode="numeric" {...register(`equipments.${i}.quantity`, { valueAsNumber: true })} />}
                </Field>
                <Field label="Local de instalação" error={e?.location?.message} className="col-span-2 sm:col-span-6">
                  {(a) => <Input {...a} {...register(`equipments.${i}.location`)} autoComplete="off" placeholder="Ex.: quarto do casal, recepção" />}
                </Field>
              </div>
            </li>
          );
        })}
      </ol>
      <SmallButton icon={Plus} tone="primary" className="mt-4 w-full sm:w-auto" onClick={() => append(newEquipment())}>
        Adicionar equipamento
      </SmallButton>
    </FormSection>
  );
}

export function ServicesSection() {
  const { control, setValue } = useFormContext<ServiceOrder>();
  const selected = useWatch({ control, name: 'services' }) ?? [];
  const custom = useWatch({ control, name: 'customServices' }) ?? [];
  const [draft, setDraft] = useState('');

  const toggle = (k: keyof typeof STANDARD_SERVICES) =>
    setValue('services', selected.includes(k) ? selected.filter((s) => s !== k) : [...selected, k], { shouldDirty: true });

  const addCustom = () => {
    const v = draft.trim();
    if (!v || custom.includes(v)) return;
    setValue('customServices', [...custom, v], { shouldDirty: true });
    setDraft('');
  };

  return (
    <FormSection id="os-servicos" step={4} title="Serviços executados" description="Toque para selecionar. Inclua serviços personalizados se precisar." icon={Wrench}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Serviços">
        {(Object.entries(STANDARD_SERVICES) as [keyof typeof STANDARD_SERVICES, string][]).map(([k, label]) => {
          const on = selected.includes(k);
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(k)}
              className={`min-h-[44px] rounded-full border px-4 text-sm font-bold transition ${
                on ? 'border-brand bg-brand text-white shadow-[0_6px_16px_-8px_rgba(0,119,204,0.8)]' : 'border-slate-300 bg-white text-ink-muted hover:border-brand hover:text-brand'
              }`}
            >
              {label}
            </button>
          );
        })}
        {custom.map((c) => (
          <span key={c} className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-navy bg-navy pl-4 pr-1.5 text-sm font-bold text-white">
            {c}
            <button
              type="button"
              onClick={() => setValue('customServices', custom.filter((x) => x !== c), { shouldDirty: true })}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"
              aria-label={`Remover serviço ${c}`}
            >
              <X className="h-4 w-4" />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <label htmlFor="custom-service" className="sr-only">
          Serviço personalizado
        </label>
        <Input
          id="custom-service"
          value={draft}
          maxLength={80}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Outro serviço (ex.: troca de capacitor)"
        />
        <SmallButton icon={Plus} onClick={addCustom} disabled={!draft.trim()} className="shrink-0">
          <span className="hidden sm:inline">Incluir</span>
        </SmallButton>
      </div>
    </FormSection>
  );
}

const reportFields: { name: keyof ServiceOrder['report']; label: string; placeholder: string; rows?: number }[] = [
  { name: 'complaint', label: 'Problema relatado pelo cliente', placeholder: 'O que o cliente informou', rows: 2 },
  { name: 'diagnosis', label: 'Diagnóstico técnico', placeholder: 'O que foi identificado na avaliação', rows: 3 },
  { name: 'performed', label: 'Serviços executados', placeholder: 'Descreva o que foi feito', rows: 3 },
  { name: 'parts', label: 'Peças substituídas', placeholder: 'Peças/componentes trocados', rows: 2 },
  { name: 'recommendations', label: 'Recomendações técnicas', placeholder: 'Orientações ao cliente', rows: 2 },
  { name: 'notes', label: 'Observações adicionais', placeholder: '', rows: 2 },
];

export function ReportSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ServiceOrder>();
  return (
    <FormSection id="os-diagnostico" step={5} title="Diagnóstico técnico" description="Campos opcionais. Textos longos quebram página no PDF automaticamente." icon={Stethoscope}>
      <div className="grid gap-4 sm:grid-cols-2">
        {reportFields.map((f) => (
          <Field key={f.name} label={f.label} error={errors.report?.[f.name]?.message} className={f.rows && f.rows > 2 ? 'sm:col-span-2' : ''}>
            {(a) => <Textarea {...a} rows={f.rows} placeholder={f.placeholder} {...register(`report.${f.name}`)} />}
          </Field>
        ))}
      </div>
    </FormSection>
  );
}

