import { useEffect, useState } from 'react';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';

/**
 * Desktop: botão flutuante do WhatsApp.
 * Mobile: barra de conversão fixa na base (exibida após rolar a primeira dobra).
 * Apenas um elemento flutuante por breakpoint, evitando sobreposições.
 */
export function ConversionBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div
        className={`fixed bottom-6 right-6 z-40 hidden transition-all duration-300 lg:block ${
          visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <WhatsAppLink
          context="orcamento-geral"
          placement="botao-flutuante"
          className="btn btn-whatsapp !h-14 !w-14 !min-h-0 !rounded-full !p-0 shadow-lift"
          ariaLabel="Conversar com a Sofiar pelo WhatsApp"
          icon={false}
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true" fill="currentColor">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm4.52 11.99c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
          </svg>
        </WhatsAppLink>
      </div>

      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-navy/10 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'
        }`}
      >
        <WhatsAppLink context="orcamento-geral" placement="barra-mobile" event="quote_request" className="btn btn-whatsapp w-full">
          Solicitar orçamento pelo WhatsApp
        </WhatsAppLink>
      </div>
    </>
  );
}
