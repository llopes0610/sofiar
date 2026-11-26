import type { ReactNode } from 'react';
import { WhatsAppIcon } from '@/components/brand/SocialIcons';
import { track } from '@/services/analytics';
import { whatsappLinkFor, type WhatsAppContext } from '@/services/whatsapp';

type Props = {
  context: WhatsAppContext;
  /** Origem do clique no site (cabecalho, hero, servico, rodape...). Sem dados pessoais. */
  placement: string;
  children: ReactNode;
  className?: string;
  icon?: boolean;
  event?: 'whatsapp_click' | 'quote_request' | 'service_click';
  ariaLabel?: string;
};

export function WhatsAppLink({ context, placement, children, className = 'btn btn-whatsapp', icon = true, event = 'whatsapp_click', ariaLabel }: Props) {
  return (
    <a
      href={whatsappLinkFor(context)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      onClick={() => {
        track(event, { context, placement });
        if (event !== 'whatsapp_click') track('whatsapp_click', { context, placement });
      }}
    >
      {icon && <WhatsAppIcon className="h-5 w-5 shrink-0" />}
      {children}
    </a>
  );
}
