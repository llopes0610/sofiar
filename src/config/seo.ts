import { company, confirmedAreas } from './company';
import { homeFaq, type FaqItem } from './faq';

export type PageMeta = {
  path: string;
  title: string;
  description: string;
  /** Imagem de compartilhamento (caminho absoluto no site). */
  image?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
  /** Incluir no sitemap.xml */
  sitemap?: boolean;
  changefreq?: 'weekly' | 'monthly' | 'yearly';
  priority?: number;
};

const url = (path: string) => `${company.siteUrl}${path === '/' ? '/' : path}`;
const BUSINESS_ID = `${company.siteUrl}/#empresa`;

export const DEFAULT_OG_IMAGE = '/images/og-sofiar.png';

function businessSchema(): Record<string, unknown> {
  const areas = confirmedAreas().map((a) => ({ '@type': 'City', name: `${a.city} - ${a.state}` }));
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HVACBusiness',
    '@id': BUSINESS_ID,
    name: company.name,
    slogan: company.slogan,
    description: company.description,
    url: url('/'),
    logo: url('/brand/logo-principal.png'),
    image: url(DEFAULT_OG_IMAGE),
    telephone: `+${company.whatsapp.number}`,
    areaServed: areas,
    sameAs: [company.instagram.url],
    address: company.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: `${company.address.street}, ${company.address.number}`,
          addressLocality: company.address.city,
          addressRegion: company.address.state,
          postalCode: company.address.postalCode,
          addressCountry: 'BR',
        }
      : {
          '@type': 'PostalAddress',
          addressLocality: company.region.primaryCity,
          addressRegion: company.region.state,
          addressCountry: 'BR',
        },
    knowsAbout: [
      'Instalação de ar-condicionado',
      'Manutenção preventiva de ar-condicionado',
      'Manutenção corretiva de ar-condicionado',
      'Higienização de ar-condicionado',
      'Climatização residencial e comercial',
    ],
  };
  if (company.email) schema.email = company.email;
  if (company.openingHoursSchema.length) schema.openingHours = company.openingHoursSchema;
  if (company.cnpj) schema.taxID = company.cnpj;
  if (company.foundedYear) schema.foundingDate = String(company.foundedYear);
  return schema;
}

function websiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${company.siteUrl}/#site`,
    url: url('/'),
    name: company.name,
    inLanguage: 'pt-BR',
    publisher: { '@id': BUSINESS_ID },
  };
}

export function faqSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  };
}

function serviceSchema(name: string, serviceType: string, description: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    serviceType,
    description,
    url: url(path),
    provider: { '@id': BUSINESS_ID },
    areaServed: confirmedAreas().map((a) => ({ '@type': 'City', name: `${a.city} - ${a.state}` })),
  };
}

function breadcrumb(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: url(it.path),
    })),
  };
}

export const homeServicesSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Serviços da Sofiar Refrigeração',
  itemListElement: [
    ['Instalação de ar-condicionado', '/servicos/instalacao'],
    ['Manutenção de ar-condicionado', '/servicos/manutencao'],
    ['Higienização de ar-condicionado', '/servicos/higienizacao'],
  ].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, url: url(path) })),
});

export const pages: Record<string, PageMeta> = {
  home: {
    path: '/',
    title: 'Ar-condicionado em Praia Grande | Instalação, Manutenção e Higienização | Sofiar Refrigeração',
    description:
      'Instalação, manutenção e higienização de ar-condicionado em Praia Grande e região. Atendimento residencial e comercial com qualidade técnica. Orçamento pelo WhatsApp.',
    jsonLd: [businessSchema(), websiteSchema(), homeServicesSchema(), faqSchema(homeFaq)],
    sitemap: true,
    changefreq: 'monthly',
    priority: 1,
  },
  installation: {
    path: '/servicos/instalacao',
    title: 'Instalação de Ar-Condicionado em Praia Grande | Sofiar Refrigeração',
    description:
      'Instalação de ar-condicionado em Praia Grande e região, respeitando as características do ambiente e as recomendações técnicas do fabricante. Solicite seu orçamento.',
    jsonLd: [
      serviceSchema(
        'Instalação de ar-condicionado em Praia Grande',
        'Instalação de ar-condicionado',
        'Instalação de equipamentos de ar-condicionado para residências e empresas em Praia Grande e região.',
        '/servicos/instalacao',
      ),
      breadcrumb([
        { name: 'Início', path: '/' },
        { name: 'Instalação de ar-condicionado', path: '/servicos/instalacao' },
      ]),
    ],
    sitemap: true,
    changefreq: 'monthly',
    priority: 0.9,
  },
  maintenance: {
    path: '/servicos/manutencao',
    title: 'Manutenção e Conserto de Ar-Condicionado em Praia Grande | Sofiar Refrigeração',
    description:
      'Manutenção preventiva e corretiva de ar-condicionado em Praia Grande e região. Avaliação técnica para identificar problemas e manter o equipamento funcionando bem.',
    jsonLd: [
      serviceSchema(
        'Manutenção de ar-condicionado em Praia Grande',
        'Manutenção de ar-condicionado',
        'Manutenção preventiva e corretiva de ar-condicionado em Praia Grande e região.',
        '/servicos/manutencao',
      ),
      breadcrumb([
        { name: 'Início', path: '/' },
        { name: 'Manutenção de ar-condicionado', path: '/servicos/manutencao' },
      ]),
    ],
    sitemap: true,
    changefreq: 'monthly',
    priority: 0.9,
  },
  cleaning: {
    path: '/servicos/higienizacao',
    title: 'Higienização e Limpeza de Ar-Condicionado em Praia Grande | Sofiar Refrigeração',
    description:
      'Higienização completa e limpeza técnica de ar-condicionado em Praia Grande e região, para a conservação do equipamento e a qualidade do ar. Peça seu orçamento.',
    jsonLd: [
      serviceSchema(
        'Higienização de ar-condicionado em Praia Grande',
        'Higienização de ar-condicionado',
        'Limpeza técnica e higienização completa de ar-condicionado em Praia Grande e região.',
        '/servicos/higienizacao',
      ),
      breadcrumb([
        { name: 'Início', path: '/' },
        { name: 'Higienização de ar-condicionado', path: '/servicos/higienizacao' },
      ]),
    ],
    sitemap: true,
    changefreq: 'monthly',
    priority: 0.9,
  },
  privacy: {
    path: '/privacidade',
    title: 'Política de Privacidade | Sofiar Refrigeração',
    description: 'Saiba como a Sofiar Refrigeração trata as informações de quem visita o site e entra em contato pelo WhatsApp.',
    sitemap: true,
    changefreq: 'yearly',
    priority: 0.3,
  },
  serviceOrder: {
    path: '/os',
    title: 'Ordem de Serviço | Sofiar Refrigeração',
    description: 'Ferramenta interna.',
    noindex: true,
  },
  notFound: {
    path: '/404',
    title: 'Página não encontrada | Sofiar Refrigeração',
    description: 'A página que você procura não foi encontrada.',
    noindex: true,
  },
};

export const absoluteUrl = url;
