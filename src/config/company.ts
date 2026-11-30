/**
 * Configuração comercial centralizada da Sofiar Refrigeração.
 *
 * REGRA: informações não confirmadas pela empresa ficam como `null`/lista vazia
 * e NÃO são exibidas no site. Basta preencher aqui para que apareçam.
 */

export type ServiceArea = {
  city: string;
  state: string;
  /** Só é publicada no site quando `confirmed` for true. */
  confirmed: boolean;
};

export type PortfolioItem = {
  /** Caminho em /public, ex.: /images/portfolio/higienizacao-01.webp */
  src: string;
  type: 'image' | 'video';
  /** Para vídeo: imagem de capa opcional. */
  poster?: string;
  alt: string;
  caption?: string;
  category: 'antes-depois' | 'instalacao' | 'manutencao' | 'equipamento' | 'bastidores';
};

export type Testimonial = {
  author: string;
  text: string;
  /** 1 a 5, somente se informado pelo cliente/plataforma. */
  rating?: number;
  source?: 'Google' | 'Instagram' | 'WhatsApp' | 'Outro';
  date?: string;
  /** Só é publicado quando verificado (autorização do cliente / avaliação pública real). */
  verified: boolean;
};

export const company = {
  name: 'Sofiar Refrigeração',
  shortName: 'Sofiar',
  slogan: 'Conforto térmico em boas mãos.',
  segment: 'Refrigeração e climatização',
  description:
    'Instalação, manutenção e higienização de ar-condicionado em Praia Grande e região, para residências, comércios, condomínios, pousadas e empresas.',

  siteUrl: 'https://sofiar.com.br',

  whatsapp: {
    /** Somente dígitos, com DDI e DDD. */
    number: '5513996534120',
    display: '(13) 99653-4120',
  },

  instagram: {
    handle: 'sofiar.climatizacao',
    url: 'https://www.instagram.com/sofiar.climatizacao/',
  },

  region: {
    primaryCity: 'Praia Grande',
    state: 'SP',
    stateName: 'São Paulo',
    label: 'Praia Grande e região',
  },

  /**
   * Cidades atendidas. Santos, São Vicente e Mongaguá estão preparadas, mas só
   * aparecem no site quando `confirmed: true` (após confirmação da empresa).
   */
  serviceAreas: [
    { city: 'Praia Grande', state: 'SP', confirmed: true },
    { city: 'São Vicente', state: 'SP', confirmed: false },
    { city: 'Santos', state: 'SP', confirmed: false },
    { city: 'Mongaguá', state: 'SP', confirmed: false },
  ] satisfies ServiceArea[],

  audiences: ['Residências', 'Comércios', 'Condomínios', 'Pousadas', 'Empresas', 'Escritórios'],

  brands: ['Daikin', 'Fujitsu', 'Samsung', 'LG'],

  // ---- Dados opcionais: preencha somente com informação real ----
  /** Ex.: '00.000.000/0001-00' */
  cnpj: null as string | null,
  /** Endereço comercial, se houver atendimento no local. */
  address: null as null | {
    street: string;
    number: string;
    district: string;
    city: string;
    state: string;
    postalCode: string;
  },
  /** Ex.: 'Segunda a sexta, das 8h às 18h' */
  openingHours: null as string | null,
  /** Formato schema.org, ex.: ['Mo-Fr 08:00-18:00'] */
  openingHoursSchema: [] as string[],
  email: null as string | null,
  /** Ano de fundação. Não exibido se null. */
  foundedYear: null as number | null,

  /** Fotos/vídeos REAIS de serviços realizados. Lista vazia = seção oculta. */
  portfolio: [] as PortfolioItem[],

  /** Avaliações REAIS e verificadas. Lista vazia = seção oculta. */
  testimonials: [] as Testimonial[],

  /**
   * Foto real do hero (ex.: '/images/hero-tecnico.webp'). Enquanto for null,
   * o site usa uma ilustração vetorial da marca, sem fotos de banco de imagens
   * apresentadas como trabalho da empresa.
   */
  heroImage: null as null | { src: string; alt: string; width: number; height: number },
} as const;

export const confirmedAreas = () => company.serviceAreas.filter((a) => a.confirmed);
export const verifiedTestimonials = () => company.testimonials.filter((t) => t.verified);
