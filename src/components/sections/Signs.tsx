import { maintenanceSigns } from '@/config/services';
import { signIcons } from '@/components/ui/icons';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { Reveal } from '@/components/ui/Reveal';

export function Signs() {
  return (
    <section aria-labelledby="sinais-title" className="relative overflow-hidden bg-navy py-20 text-white sm:py-28">
      <div className="pointer-events-none absolute -right-40 top-10 h-[480px] w-[480px] rounded-full bg-brand/20 blur-[120px]" aria-hidden="true" />
      <div className="container relative grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow eyebrow-light">Fique atento</p>
            <h2 id="sinais-title" className="h2 mt-4 !text-white">
              Seu ar-condicionado está dando sinais de que precisa de manutenção?
            </h2>
            <p className="lead mt-5 !text-slate-300">
              Alguns sintomas indicam que é hora de uma avaliação. Quanto antes o problema for identificado, mais simples tende a ser a
              solução.
            </p>
            <WhatsAppLink context="sinais-de-manutencao" placement="secao-sinais" event="quote_request" className="btn btn-whatsapp mt-8">
              Quero uma avaliação
            </WhatsAppLink>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {maintenanceSigns.map((s, i) => {
            const Icon = signIcons[s.icon];
            return (
              <Reveal as="li" key={s.title} delay={(i % 2) * 0.06} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-sky/40 hover:bg-white/[0.07]">
                <Icon className="h-7 w-7 text-sky" aria-hidden="true" strokeWidth={1.8} />
                <h3 className="mt-5 text-[1.075rem] font-bold">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-slate-400">{s.text}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
