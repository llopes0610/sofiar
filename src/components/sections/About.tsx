import { Building2, Briefcase, Hotel, House, Store, Users } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { company } from '@/config/company';

const audienceIcons = [House, Store, Users, Hotel, Building2, Briefcase];

export function About() {
  return (
    <section id="sobre" aria-labelledby="sobre-title" className="py-20 sm:py-28">
      <div className="container grid gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-6">
          <p className="eyebrow">Sobre nós</p>
          <h2 id="sobre-title" className="h2 mt-4">
            Mais do que climatização. Conforto e tranquilidade para você.
          </h2>
        </Reveal>

        <Reveal className="lg:col-span-6 lg:pt-10" delay={0.08}>
          <div className="space-y-5 text-[1.0625rem] leading-relaxed text-ink-muted">
            <p>
              A <strong className="font-bold text-navy">Sofiar Refrigeração</strong> cuida da climatização de casas e empresas em{' '}
              {company.region.label}. Nosso trabalho é simples de explicar: deixar o seu ambiente na temperatura certa, com o
              equipamento funcionando bem e com segurança.
            </p>
            <p>
              Cada atendimento começa entendendo a sua necessidade — o tipo de aparelho, o ambiente e a forma como ele é usado.
              A partir daí, orientamos com clareza e executamos o serviço com cuidado técnico, do primeiro contato à finalização.
            </p>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-12" delay={0.1}>
          <div className="mt-2 rounded-[1.75rem] bg-mist p-6 sm:p-8">
            <p className="text-sm font-bold text-navy">Atendemos</p>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {company.audiences.map((a, i) => {
                const Icon = audienceIcons[i % audienceIcons.length];
                return (
                  <li key={a} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-[0.95rem] font-semibold text-navy shadow-soft">
                    <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    {a}
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
