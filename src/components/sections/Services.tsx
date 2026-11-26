import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { services } from '@/config/services';
import { serviceIcons } from '@/components/ui/icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { Reveal } from '@/components/ui/Reveal';
import { track } from '@/services/analytics';

export function Services() {
  return (
    <section id="servicos" aria-labelledby="servicos-title" className="bg-mist py-20 sm:py-28">
      <div className="container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="servicos-title"
            eyebrow="Serviços"
            title="Tudo o que o seu ar-condicionado precisa"
            lead="Da instalação à higienização, cuidamos do equipamento para que ele funcione bem no dia a dia."
          />
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] border border-navy/[0.07] bg-navy/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const Icon = serviceIcons[s.icon];
            return (
              <Reveal as="li" key={s.id} delay={(i % 3) * 0.06} className="group relative flex flex-col bg-white p-7 transition-colors hover:bg-brand-50/40 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-[1.2rem] font-extrabold tracking-tight text-navy">{s.title}</h3>
                <p className="mt-3 flex-1 text-[0.97rem] leading-relaxed text-ink-muted">{s.description}</p>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <WhatsAppLink
                    context={s.whatsapp}
                    placement={`servico-${s.id}`}
                    event="service_click"
                    className="inline-flex items-center gap-2 rounded-full bg-whatsapp/10 px-4 py-2.5 text-sm font-bold text-whatsapp-dark transition-colors hover:bg-whatsapp hover:text-[#05351B]"
                    ariaLabel={`Solicitar orçamento de ${s.title.toLowerCase()} pelo WhatsApp`}
                  >
                    Solicitar orçamento
                  </WhatsAppLink>
                  {s.href && (
                    <Link to={s.href} className="link-arrow text-sm" onClick={() => track('service_click', { service: s.id, placement: 'saiba-mais' })}>
                      Saiba mais
                      <span className="sr-only"> sobre {s.title.toLowerCase()}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
