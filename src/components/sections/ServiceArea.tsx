import { MapPin } from 'lucide-react';
import { company, confirmedAreas } from '@/config/company';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { Reveal } from '@/components/ui/Reveal';

/**
 * Área de atendimento (SEO local). Somente cidades com `confirmed: true`
 * em src/config/company.ts são exibidas.
 */
export function ServiceArea() {
  const areas = confirmedAreas();
  return (
    <section id="contato" aria-labelledby="area-title" className="py-20 sm:py-28">
      <div className="container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
            <svg className="pointer-events-none absolute -right-10 top-0 h-full w-2/3 text-white/[0.05]" viewBox="0 0 400 400" fill="none" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={i} cx="300" cy="200" r={40 + i * 42} stroke="currentColor" strokeWidth="1.5" />
              ))}
            </svg>
            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="eyebrow eyebrow-light">Área de atendimento</p>
                <h2 id="area-title" className="h2 mt-4 !text-white">
                  Ar-condicionado em Praia Grande e região
                </h2>
                <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-slate-300">
                  A Sofiar Refrigeração realiza instalação, manutenção, higienização e conserto de ar-condicionado em Praia Grande e
                  região, atendendo residências, comércios, condomínios, pousadas e empresas do litoral paulista. Fale com a gente
                  para confirmar o atendimento no seu bairro.
                </p>
                <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Cidades atendidas">
                  {areas.map((a) => (
                    <li key={a.city} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold">
                      <MapPin className="h-4 w-4 text-sky" aria-hidden="true" />
                      {a.city} — {a.state}
                    </li>
                  ))}
                  {areas.length === 1 && (
                    <li className="inline-flex items-center rounded-full border border-dashed border-white/20 px-4 py-2 text-sm text-slate-300">
                      e região
                    </li>
                  )}
                </ul>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-3xl bg-white p-7 text-ink sm:p-8">
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand">Contato direto</p>
                  <p className="mt-3 text-2xl font-extrabold tracking-tight text-navy">{company.whatsapp.display}</p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">
                    Envie uma mensagem com o serviço desejado, o tipo de equipamento e o bairro.
                  </p>
                  <WhatsAppLink context="orcamento-geral" placement="area-atendimento" event="quote_request" className="btn btn-whatsapp mt-6 w-full">
                    Chamar no WhatsApp
                  </WhatsAppLink>
                  <a
                    href={company.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline mt-3 w-full"
                  >
                    Ver o Instagram @{company.instagram.handle}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
