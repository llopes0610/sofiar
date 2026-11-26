import { differentials } from '@/config/services';
import { differentialIcons } from '@/components/ui/icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';

export function Differentials() {
  return (
    <section aria-labelledby="diferenciais-title" className="py-20 sm:py-28">
      <div className="container">
        <SectionHeading
          id="diferenciais-title"
          eyebrow="Diferenciais"
          title="Por que escolher a Sofiar"
          lead="O que você pode esperar do nosso atendimento, do primeiro contato até a finalização do serviço."
        />
        <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {differentials.map((d, i) => {
            const Icon = differentialIcons[d.icon];
            return (
              <Reveal as="li" key={d.title} delay={(i % 3) * 0.06} className="flex gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand/15 text-brand">
                  <Icon className="h-6 w-6" aria-hidden="true" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-[1.075rem] font-extrabold text-navy">{d.title}</h3>
                  <p className="mt-2 text-[0.97rem] leading-relaxed text-ink-muted">{d.text}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
