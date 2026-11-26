import type { WhatsAppContext } from '@/services/whatsapp';

export type ServiceIcon = 'install' | 'preventive' | 'corrective' | 'cleaning' | 'climate' | 'support';

export type ServiceSummary = {
  id: string;
  title: string;
  description: string;
  icon: ServiceIcon;
  whatsapp: WhatsAppContext;
  /** Página dedicada, quando existir. */
  href?: string;
};

export const services: ServiceSummary[] = [
  {
    id: 'instalacao',
    title: 'Instalação de ar-condicionado',
    description:
      'Instalação adequada de equipamentos, respeitando as características do ambiente e as recomendações técnicas.',
    icon: 'install',
    whatsapp: 'instalacao',
    href: '/servicos/instalacao',
  },
  {
    id: 'manutencao-preventiva',
    title: 'Manutenção preventiva',
    description: 'Cuidados periódicos que contribuem para o desempenho, a eficiência e a conservação do equipamento.',
    icon: 'preventive',
    whatsapp: 'manutencao-preventiva',
    href: '/servicos/manutencao',
  },
  {
    id: 'manutencao-corretiva',
    title: 'Manutenção corretiva',
    description: 'Avaliação técnica e identificação de problemas relacionados ao funcionamento do ar-condicionado.',
    icon: 'corrective',
    whatsapp: 'manutencao-corretiva',
    href: '/servicos/manutencao',
  },
  {
    id: 'higienizacao',
    title: 'Higienização completa',
    description: 'Limpeza técnica para auxiliar na conservação do equipamento e na qualidade do ar.',
    icon: 'cleaning',
    whatsapp: 'higienizacao',
    href: '/servicos/higienizacao',
  },
  {
    id: 'climatizacao',
    title: 'Climatização residencial e comercial',
    description: 'Soluções de climatização adequadas às necessidades de diferentes ambientes.',
    icon: 'climate',
    whatsapp: 'climatizacao',
  },
  {
    id: 'suporte',
    title: 'Suporte técnico especializado',
    description: 'Atendimento para avaliação e resolução de problemas relacionados aos equipamentos.',
    icon: 'support',
    whatsapp: 'suporte-tecnico',
  },
];

export const maintenanceSigns = [
  { icon: 'thermo', title: 'Não está gelando adequadamente', text: 'O ambiente demora a resfriar ou a temperatura não chega ao ponto desejado.' },
  { icon: 'smell', title: 'Apresenta mau cheiro', text: 'Odores ao ligar o aparelho podem indicar acúmulo de sujeira nos componentes internos.' },
  { icon: 'noise', title: 'Faz barulhos incomuns', text: 'Ruídos, estalos ou vibrações diferentes do habitual merecem uma avaliação.' },
  { icon: 'leak', title: 'Está vazando água', text: 'Gotejamento na parede ou no piso pode ter relação com o dreno ou com a instalação.' },
  { icon: 'energy', title: 'O consumo de energia aumentou', text: 'Um equipamento sem manutenção pode precisar trabalhar mais para climatizar.' },
  { icon: 'calendar', title: 'Está há muito tempo sem limpeza', text: 'Se você não lembra da última manutenção, é um bom momento para revisar.' },
] as const;

export const differentials = [
  { icon: 'quality', title: 'Qualidade no atendimento', text: 'Cuidado com cada etapa do serviço, do primeiro contato à finalização.' },
  { icon: 'personal', title: 'Atendimento personalizado', text: 'Orientação de acordo com o seu equipamento, o seu ambiente e a sua rotina.' },
  { icon: 'agility', title: 'Agilidade no atendimento', text: 'Contato direto pelo WhatsApp para entender sua necessidade com rapidez.' },
  { icon: 'support', title: 'Suporte técnico especializado', text: 'Avaliação técnica para identificar a causa do problema antes de agir.' },
  { icon: 'spaces', title: 'Soluções para diferentes ambientes', text: 'Quartos, salas, lojas, escritórios, pousadas e áreas comuns de condomínios.' },
  { icon: 'buildings', title: 'Residencial e comercial', text: 'Atendimento para residências, comércios, condomínios, pousadas e empresas.' },
] as const;

export const steps = [
  { title: 'Entre em contato pelo WhatsApp', text: 'Uma mensagem é suficiente para iniciar o atendimento.' },
  { title: 'Informe sua necessidade', text: 'Conte qual é o serviço, o equipamento e o local.' },
  { title: 'Receba as orientações', text: 'Tire suas dúvidas e solicite o seu orçamento.' },
  { title: 'Agende o atendimento técnico', text: 'Combine o melhor dia e horário para a visita.' },
] as const;
