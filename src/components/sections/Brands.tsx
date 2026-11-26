import { company } from '@/config/company';
import { Reveal } from '@/components/ui/Reveal';

/**
 * Apresentação tipográfica das marcas (sem uso de logotipos registrados),
 * reforçando o atendimento multimarcas sem sugerir credenciamento oficial.
 */
const styles: Record<string, string> = {
  Daikin: 'font-extrabold italic tracking-[0.02em]',
  Fujitsu: 'font-bold tracking-[0.04em]',
  Samsung: 'font-extrabold tracking-[0.14em] uppercase text-[0.85em]',
  LG: 'font-extrabold tracking-[0.02em]',
};

export function Brands() {
  return (
    <section id="marcas" aria-labelledby="marcas-title" className="border-y border-navy/[0.06] bg-white py-16 sm:py-20">
      <div className="container">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Multimarcas</p>
            <h2 id="marcas-title" className="mt-3 text-2xl font-extrabold tracking-tight text-navy sm:text-[1.75rem]">
              Atendemos as principais marcas do mercado
            </h2>
          </div>
          <Reveal className="lg:col-span-8">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {company.brands.map((b) => (
                <li key={b} className="flex h-20 items-center justify-center rounded-2xl border border-navy/[0.07] bg-mist/60 text-[1.45rem] text-navy/70 transition-colors hover:text-navy">
                  <span className={styles[b] ?? 'font-bold'}>{b}</span>
                </li>
              ))}
              <li className="col-span-2 flex h-20 items-center justify-center rounded-2xl border border-dashed border-brand/30 px-4 text-center text-[0.95rem] font-bold text-brand sm:col-span-1">
                e outras marcas
              </li>
            </ul>
          </Reveal>
        </div>
        <p className="mt-8 text-[0.8rem] leading-relaxed text-ink-soft">
          A Sofiar Refrigeração é uma empresa independente e não é assistência técnica autorizada nem representante oficial dos
          fabricantes citados. As marcas mencionadas pertencem aos seus respectivos titulares e são citadas apenas para indicar
          compatibilidade de atendimento.
        </p>
      </div>
    </section>
  );
}
