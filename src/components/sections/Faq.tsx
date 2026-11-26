import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/config/faq';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';

type Props = { items: FaqItem[]; id?: string; title?: string; eyebrow?: string };

/** FAQ com <details>/<summary>: acessível, sem JS e com o conteúdo presente no HTML. */
export function Faq({ items, id = 'duvidas', title = 'Dúvidas frequentes', eyebrow = 'FAQ' }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-20 sm:py-28">
      <div className="container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={`${id}-title`} className="h2 mt-4">
            {title}
          </h2>
          <p className="lead mt-5">Não encontrou a sua dúvida? Fale direto com a gente.</p>
          <WhatsAppLink context="orcamento-geral" placement={`faq-${id}`} className="btn btn-outline mt-7 !text-navy">
            Perguntar pelo WhatsApp
          </WhatsAppLink>
        </div>
        <div className="lg:col-span-8">
          <ul className="divide-y divide-navy/[0.08] border-y border-navy/[0.08]">
            {items.map((item) => (
              <li key={item.question}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left">
                    <h3 className="text-[1.05rem] font-bold text-navy sm:text-lg">{item.question}</h3>
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-navy transition-transform duration-200 group-open:rotate-180 group-open:bg-brand group-open:text-white">
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="-mt-1 max-w-3xl pb-6 pr-12 text-[0.98rem] leading-relaxed text-ink-muted">{item.answer}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
