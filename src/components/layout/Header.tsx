import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { WhatsAppLink } from '@/components/ui/WhatsAppLink';

export const navItems = [
  { label: 'Início', to: '/' },
  { label: 'Sobre nós', to: '/#sobre' },
  { label: 'Serviços', to: '/#servicos' },
  { label: 'Marcas', to: '/#marcas' },
  { label: 'Dúvidas frequentes', to: '/#duvidas' },
  { label: 'Contato', to: '/#contato' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        solid ? 'bg-white/90 shadow-[0_1px_0_rgba(7,27,51,0.08)] backdrop-blur-xl' : 'bg-navy'
      }`}
    >
      <div className="container flex h-[72px] items-center justify-between gap-6">
        <Link to="/" className="shrink-0 rounded-lg">
          <Logo tone={solid ? 'light' : 'dark'} size="sm" />
          <span className="sr-only"> — página inicial</span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`rounded-full px-3.5 py-2 text-[0.9rem] font-semibold transition-colors ${
                    solid ? 'text-ink-muted hover:text-navy' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <WhatsAppLink
            context="orcamento-geral"
            placement="cabecalho"
            event="quote_request"
            className="btn btn-whatsapp hidden !min-h-[42px] !px-5 !text-sm sm:inline-flex"
          >
            Solicitar orçamento
          </WhatsAppLink>
          <button
            type="button"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${
              solid ? 'text-navy hover:bg-mist' : 'text-white hover:bg-white/10'
            }`}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <div id="menu-mobile" hidden={!open} className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-navy/5 bg-white lg:hidden">
        <nav aria-label="Menu móvel" className="container py-6">
          <ul className="divide-y divide-navy/5">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="flex items-center justify-between py-4 text-lg font-bold text-navy">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <WhatsAppLink context="orcamento-geral" placement="menu-mobile" event="quote_request" className="btn btn-whatsapp mt-8 w-full">
            Solicitar orçamento pelo WhatsApp
          </WhatsAppLink>
        </nav>
      </div>
    </header>
  );
}
