import { Star } from 'lucide-react';
import { verifiedTestimonials, type Testimonial } from '@/config/company';
import { SectionHeading } from '@/components/ui/SectionHeading';

/**
 * Avaliações de clientes. Exibe somente avaliações com `verified: true`.
 * Enquanto não houver avaliações verificadas, a seção não é renderizada.
 */
export function Testimonials({ items = verifiedTestimonials() }: { items?: Testimonial[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="avaliacoes-title" className="bg-mist py-20 sm:py-28">
      <div className="container">
        <SectionHeading id="avaliacoes-title" eyebrow="Avaliações" title="O que dizem nossos clientes" />
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <li key={`${t.author}-${t.date ?? ''}`} className="rounded-3xl bg-white p-7 shadow-soft">
              <figure>
                {t.rating && (
                  <div className="flex gap-0.5 text-amber-400" aria-label={`Nota ${t.rating} de 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < t.rating! ? 'fill-current' : 'opacity-30'}`} aria-hidden="true" />
                    ))}
                  </div>
                )}
                <blockquote className="mt-4 text-[0.98rem] leading-relaxed text-ink">“{t.text}”</blockquote>
                <figcaption className="mt-5 text-sm font-bold text-navy">
                  {t.author}
                  {t.source && <span className="font-medium text-ink-soft"> · via {t.source}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
