import { useState } from 'react';
import { company, type PortfolioItem } from '@/config/company';
import { SectionHeading } from '@/components/ui/SectionHeading';

const labels: Record<PortfolioItem['category'], string> = {
  'antes-depois': 'Antes e depois',
  instalacao: 'Instalações',
  manutencao: 'Manutenções',
  equipamento: 'Equipamentos',
  bastidores: 'Bastidores',
};

/**
 * Galeria de serviços REAIS realizados pela Sofiar. Retorna null (seção oculta)
 * enquanto `company.portfolio` estiver vazio.
 */
export function Portfolio({ items = company.portfolio }: { items?: readonly PortfolioItem[] }) {
  const categories = Array.from(new Set(items.map((i) => i.category)));
  const [active, setActive] = useState<PortfolioItem['category'] | 'todos'>('todos');
  if (items.length === 0) return null;
  const visible = active === 'todos' ? items : items.filter((i) => i.category === active);

  return (
    <section aria-labelledby="portfolio-title" className="py-20 sm:py-28">
      <div className="container">
        <SectionHeading id="portfolio-title" eyebrow="Portfólio" title="Serviços realizados" lead="Registros reais de atendimentos da Sofiar Refrigeração." />
        {categories.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar portfólio">
            {(['todos', ...categories] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={active === c}
                onClick={() => setActive(c)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${active === c ? 'bg-navy text-white' : 'bg-mist text-ink-muted hover:text-navy'}`}
              >
                {c === 'todos' ? 'Todos' : labels[c]}
              </button>
            ))}
          </div>
        )}
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <li key={item.src} className="overflow-hidden rounded-3xl bg-mist">
              <figure>
                {item.type === 'video' ? (
                  <video src={item.src} poster={item.poster} controls preload="none" playsInline className="aspect-[4/3] w-full object-cover" aria-label={item.alt} />
                ) : (
                  <img src={item.src} alt={item.alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                )}
                {item.caption && <figcaption className="px-5 py-4 text-sm text-ink-muted">{item.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
