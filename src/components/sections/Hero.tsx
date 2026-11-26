import { ArrowDown, Check } from 'lucide-react';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { HeroVisual } from './HeroVisual';
import { company } from '@/config/company';

const trust = ['Atendimento especializado', 'Qualidade no serviço', 'Residencial e comercial', company.region.label];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy pb-16 pt-[104px] text-white sm:pb-20 lg:pb-28 lg:pt-[136px]">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-brand/25 blur-[120px]" />
        <div className="absolute -right-20 bottom-0 h-[420px] w-[420px] rounded-full bg-sky/10 blur-[110px]" />
        <svg className="absolute bottom-0 left-0 w-full text-white/[0.04]" viewBox="0 0 1440 200" preserveAspectRatio="none" fill="none">
          <path d="M0 120 C 240 60, 480 180, 720 120 S 1200 60, 1440 120" stroke="currentColor" strokeWidth="2" />
          <path d="M0 160 C 240 100, 480 220, 720 160 S 1200 100, 1440 160" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      <div className="container grid items-center gap-12 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1.5 pl-2 pr-4 text-[0.8rem] font-semibold text-slate-200">
            <span className="rounded-full bg-sky px-2 py-0.5 text-[0.7rem] font-extrabold uppercase tracking-wider text-navy">Ar-condicionado</span>
            {company.region.label}
          </p>

          <h1 id="hero-title" className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-display lg:text-display-lg">
            Seu conforto começa com a <span className="text-sky">temperatura ideal.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-slate-300 sm:text-lg">
            Instalação, manutenção e higienização de ar-condicionado em Praia Grande e região. Qualidade técnica e atendimento
            especializado para sua casa ou empresa.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <WhatsAppLink context="orcamento-geral" placement="hero" event="quote_request" className="btn btn-whatsapp !min-h-[54px] !px-7">
              Solicitar orçamento pelo WhatsApp
            </WhatsAppLink>
            <a href="#servicos" className="btn btn-ghost-light !min-h-[54px]">
              Conhecer nossos serviços
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <ul className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-3 text-[0.92rem] text-slate-200">
            {trust.map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky/15 text-sky">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}
