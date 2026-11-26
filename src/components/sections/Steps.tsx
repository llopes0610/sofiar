import { steps } from '@/config/services';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { Reveal } from '@/components/ui/Reveal';

export function Steps() {
  return (
    <section aria-labelledby="como-funciona-title" className="bg-mist py-20 sm:py-28">
      <div className="container">
        <SectionHeading
          id="como-funciona-title"
          eyebrow="Como funciona"
          title="Contratar é simples"
          lead="Sem formulários longos e sem burocracia. Tudo começa com uma mensagem."
          align="center"
        />
        <div className="relative mt-16">
        <div className="absolute left-[12%] right-[12%] top-7 hidden h-px bg-gradient-to-r from-brand/0 via-brand/30 to-brand/0 lg:block" aria-hidden="true" />
        <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.08} className="relative text-center">
              <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-lg font-extrabold text-brand shadow-soft ring-1 ring-brand/15">
                {i + 1}
              </span>
              <h3 className="mx-auto mt-6 max-w-[15rem] text-[1.075rem] font-extrabold text-navy">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[16rem] text-[0.95rem] leading-relaxed text-ink-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
        </div>
        <div className="mt-14 text-center">
          <WhatsAppLink context="orcamento-geral" placement="como-funciona" event="quote_request">
            Começar pelo WhatsApp
          </WhatsAppLink>
        </div>
      </div>
    </section>
  );
}
