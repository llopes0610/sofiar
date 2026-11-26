import { z } from 'zod';
import { isValidBrazilPhone, isValidCpfOrCnpj } from '../utils/masks';

export const OS_STATUS = {
  orcamento: 'Orçamento',
  aguardando: 'Aguardando execução',
  andamento: 'Em andamento',
  concluido: 'Serviço concluído',
  cancelado: 'Cancelado',
} as const;

export const PAYMENT_METHODS = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  credito: 'Cartão de crédito',
  debito: 'Cartão de débito',
  transferencia: 'Transferência bancária',
  outros: 'Outros',
} as const;

export const PAYMENT_STATUS = {
  pendente: 'Pendente',
  parcial: 'Parcial',
  pago: 'Pago',
} as const;

export const STANDARD_SERVICES = {
  instalacao: 'Instalação',
  desinstalacao: 'Desinstalação',
  higienizacao: 'Higienização',
  preventiva: 'Manutenção preventiva',
  corretiva: 'Manutenção corretiva',
  visita: 'Visita técnica',
  avaliacao: 'Avaliação técnica',
  componentes: 'Substituição de componentes',
  outros: 'Outros serviços',
} as const;

export const EQUIPMENT_TYPES = [
  'Split hi-wall',
  'Split inverter',
  'Cassete',
  'Piso-teto',
  'Multi split',
  'Janela',
  'Portátil',
  'Duto',
  'Outro',
] as const;

export const VOLTAGES = ['127 V', '220 V', '380 V', 'Bivolt'] as const;

export const PHOTO_CATEGORIES = {
  antes: 'Antes do serviço',
  depois: 'Depois do serviço',
  equipamento: 'Equipamento',
  problema: 'Problema identificado',
} as const;

const keys = <T extends Record<string, string>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const text = (max = 200) => z.string().trim().max(max, `Máximo de ${max} caracteres`);
const required = (label: string, max = 200) => text(max).min(1, `Informe ${label}`);
const isoDate = (label: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, `Informe ${label}`);
const cents = z.number().int().min(0, 'Valor inválido').max(99_999_999_99, 'Valor muito alto');

export const equipmentSchema = z.object({
  id: z.string(),
  type: required('o tipo', 60),
  brand: text(60),
  model: text(80),
  serial: text(80),
  btus: text(20),
  voltage: text(20),
  location: text(80),
  quantity: z.number({ error: 'Informe a quantidade' }).int('Use um número inteiro').min(1, 'Mínimo 1').max(999),
});

export const lineItemSchema = z.object({
  id: z.string(),
  description: required('a descrição', 160),
  quantity: z.number({ error: 'Informe a quantidade' }).positive('Maior que zero').max(99999),
  unitCents: cents,
});

export const photoSchema = z.object({
  id: z.string(),
  category: z.enum(keys(PHOTO_CATEGORIES)),
  dataUrl: z.string().startsWith('data:image/'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: text(120),
});

export const serviceOrderSchema = z.object({
  version: z.literal(1),
  number: required('o número da OS', 40),
  issueDate: isoDate('a data de emissão'),
  serviceDate: isoDate('a data do atendimento'),
  technician: required('o nome do técnico', 80),
  status: z.enum(keys(OS_STATUS)),

  client: z.object({
    name: required('o nome ou a razão social', 120),
    document: text(18).refine((v) => v === '' || isValidCpfOrCnpj(v), 'CPF ou CNPJ inválido'),
    phone: required('o telefone', 20).refine(isValidBrazilPhone, 'Telefone inválido'),
    email: text(120).refine((v) => v === '' || z.email().safeParse(v).success, 'E-mail inválido'),
    street: required('o endereço', 120),
    number: required('o número (ou S/N)', 12),
    complement: text(60),
    district: required('o bairro', 60),
    city: required('a cidade', 60),
    cep: text(9).refine((v) => v === '' || /^\d{5}-?\d{3}$/.test(v), 'CEP inválido'),
  }),

  equipments: z.array(equipmentSchema).max(30),

  services: z.array(z.enum(keys(STANDARD_SERVICES))),
  customServices: z.array(text(80)).max(20),

  report: z.object({
    complaint: text(2000),
    diagnosis: text(4000),
    performed: text(4000),
    parts: text(2000),
    recommendations: text(2000),
    notes: text(2000),
  }),

  items: z.array(lineItemSchema).max(100),
  discount: z.object({
    type: z.enum(['amount', 'percent']),
    /** Centavos (amount) ou pontos-base 0–10000 (percent). */
    value: z.number().int().min(0),
  }),
  surchargeCents: cents,

  payment: z.object({
    method: z.union([z.enum(keys(PAYMENT_METHODS)), z.literal('')]),
    status: z.enum(keys(PAYMENT_STATUS)),
    paidCents: cents,
    notes: text(300),
  }),

  warranty: z.object({
    term: text(120),
    conditions: text(2000),
    notes: text(1000),
  }),

  photos: z.array(photoSchema).max(12, 'Máximo de 12 fotos'),

  signatures: z.object({
    client: z.string().startsWith('data:image/').or(z.literal('')),
    clientName: text(120),
    technician: z.string().startsWith('data:image/').or(z.literal('')),
  }),
});

export type ServiceOrder = z.infer<typeof serviceOrderSchema>;
export type Equipment = z.infer<typeof equipmentSchema>;
export type LineItem = z.infer<typeof lineItemSchema>;
export type OsPhoto = z.infer<typeof photoSchema>;
export type OsStatus = keyof typeof OS_STATUS;
