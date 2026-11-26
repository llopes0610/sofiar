import type { Equipment, LineItem, ServiceOrder } from '../schemas/serviceOrder';
import { generateOsNumber, todayISO, uid } from './id';

export const newEquipment = (): Equipment => ({
  id: uid(),
  type: '',
  brand: '',
  model: '',
  serial: '',
  btus: '',
  voltage: '',
  location: '',
  quantity: 1,
});

export const newLineItem = (description = ''): LineItem => ({ id: uid(), description, quantity: 1, unitCents: 0 });

export function emptyServiceOrder(now: Date = new Date()): ServiceOrder {
  return {
    version: 1,
    number: generateOsNumber(now),
    issueDate: todayISO(now),
    serviceDate: todayISO(now),
    technician: '',
    status: 'orcamento',
    client: { name: '', document: '', phone: '', email: '', street: '', number: '', complement: '', district: '', city: 'Praia Grande', cep: '' },
    equipments: [newEquipment()],
    services: [],
    customServices: [],
    report: { complaint: '', diagnosis: '', performed: '', parts: '', recommendations: '', notes: '' },
    items: [newLineItem()],
    discount: { type: 'amount', value: 0 },
    surchargeCents: 0,
    payment: { method: '', status: 'pendente', paidCents: 0, notes: '' },
    warranty: { term: '', conditions: '', notes: '' },
    photos: [],
    signatures: { client: '', clientName: '', technician: '' },
  };
}

/**
 * Duplica uma OS para um novo atendimento: mantém cliente, equipamentos, serviços e valores;
 * gera novo número e datas; limpa assinaturas, fotos, pagamento e status.
 */
export function duplicateServiceOrder(os: ServiceOrder, now: Date = new Date()): ServiceOrder {
  return {
    ...structuredClone(os),
    number: generateOsNumber(now),
    issueDate: todayISO(now),
    serviceDate: todayISO(now),
    status: 'orcamento',
    equipments: os.equipments.map((e) => ({ ...e, id: uid() })),
    items: os.items.map((i) => ({ ...i, id: uid() })),
    payment: { method: os.payment.method, status: 'pendente', paidCents: 0, notes: '' },
    photos: [],
    signatures: { client: '', clientName: '', technician: '' },
  };
}
