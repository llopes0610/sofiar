import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PageMeta as Meta } from '@/config/seo';
import type { FaqItem } from '@/config/faq';
import type { WhatsAppContext } from '@/services/whatsapp';
import { PageMeta } from '@/components/seo/PageMeta';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { Faq } from './Faq';
import { FinalCta } from './FinalCta';
import { company } from '@/config/company';

export type ServicePageProps = {
  meta: Meta;
  breadcrumb: string;
  eyebrow: string;
  title: ReactNode;
  intro: string;
  context: WhatsAppContext;
  ctaLabel: string;
  highlights: string[];
  children: ReactNode;
  faq: FaqItem[];
  current: string;
};

const allServicePages = [
  { to: '/servicos/instalacao', label: 'Instalação de ar-condicionado' },
  { to: '/servicos/manutencao', label: 'Manutenção preventiva e corretiva' },
  { to: '/servicos/higienizacao', label: 'Higienização de ar-condicionado' },
];

export function ServicePageTemplate({ meta, breadcrumb, eyebrow, title, intro, context, ctaLabel, highlights, children, faq, current }: ServicePageProps) {
  const related = allServicePages.filter((p) => p.to !== current);
  return (
    <>
      <PageMeta meta={meta} />
      <section className="relative isolate overflow-hidden bg-navy pb-16 pt-[112px] text-white sm:pb-20 lg:pt-[140px]">
        <div className="pointer-events-none absolute -left-40 top-0 -z-10 h-[460px] w-[460px] rounded-full bg-brand/25 blur-[120px]" aria-hidden="true" />
        <div className="container">
          <nav aria-label="Trilha de navegação">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="hover:text-white">
                  Início
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link to="/#servicos" className="hover:text-white">
                  Serviços
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="text-slate-200">
                {breadcrumb}
              </li>
            </ol>
          </nav>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow eyebrow-light">{eyebrow}</p>
              <h1 className="mt-4 text-[2.4rem] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-display">{title}</h1>
              <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-slate-300 sm:text-lg">{intro}</p>
            </div>
            <div className="lg:col-span-4">
              <WhatsAppLink context={context} placement={`pagina-${current}`} event="quote_request" className="btn btn-whatsapp w-full !min-h-[56px]">
                {ctaLabel}
              </WhatsAppLink>
              <p className="mt-3 text-center text-sm text-slate-400">Atendimento em {company.region.label}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-12">
          <article className="prose-sofiar lg:col-span-8 [&>h2:first-child]:mt-0">{children}</article>
          <aside className="lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-28">
              <div className="rounded-3xl bg-mist p-7">
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-600">Em resumo</p>
                <ul className="mt-5 space-y-3.5">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-[0.95rem] leading-snug text-ink">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
                <WhatsAppLink context={context} placement={`resumo-${current}`} event="quote_request" className="btn btn-whatsapp mt-7 w-full">
                  Pedir orçamento
                </WhatsAppLink>
              </div>
              <div className="rounded-3xl border border-navy/[0.08] p-7">
                <p className="text-sm font-bold text-navy">Outros serviços</p>
                <ul className="mt-4 space-y-1">
                  {related.map((r) => (
                    <li key={r.to}>
                      <Link to={r.to} className="group flex items-center justify-between gap-3 rounded-xl py-2.5 text-[0.95rem] font-semibold text-ink-muted hover:text-brand">
                        {r.label}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <div className="border-t border-navy/[0.06]">
        <Faq items={faq} id="duvidas-servico" title="Perguntas sobre este serviço" eyebrow="Dúvidas" />
      </div>
      <FinalCta context={context} />
    </>
  );
}
