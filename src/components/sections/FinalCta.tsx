import { LogoSymbol } from '@/components/brand/Logo';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';
import { Reveal } from '@/components/ui/Reveal';

type Props = {
  title?: string;
  text?: string;
  button?: string;
  context?: Parameters<typeof WhatsAppLink>[0]['context'];
};

export function FinalCta({
  title = 'Não espere o calor chegar para cuidar do seu conforto.',
  text = 'Conte com a Sofiar Refrigeração para cuidar da climatização da sua casa ou empresa.',
  button = 'Solicitar meu orçamento agora',
  context = 'orcamento-geral',
}: Props) {
  return (
    <section aria-labelledby="cta-final-title" className="pb-20 sm:pb-28">
      <div className="container">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand via-brand-600 to-navy px-6 py-16 text-center text-white sm:px-12 sm:py-20">
            <svg className="absolute inset-x-0 bottom-0 -z-10 w-full text-white/10" viewBox="0 0 1200 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path d="M0 150 C 200 90, 400 210, 600 150 S 1000 90, 1200 150" stroke="currentColor" strokeWidth="3" />
              <path d="M0 195 C 200 135, 400 255, 600 195 S 1000 135, 1200 195" stroke="currentColor" strokeWidth="3" />
            </svg>
            <LogoSymbol tone="monoWhite" className="mx-auto h-14 w-14 opacity-90" />
            <h2 id="cta-final-title" className="mx-auto mt-6 max-w-3xl text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem]">
              {title}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-white/85">{text}</p>
            <WhatsAppLink context={context} placement="cta-final" event="quote_request" className="btn btn-whatsapp mt-9 !min-h-[56px] !px-8 !text-base">
              {button}
            </WhatsAppLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
