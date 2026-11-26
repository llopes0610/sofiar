import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/SocialIcons';
import { company, confirmedAreas } from '@/config/company';
import { navItems } from './Header';
import { track } from '@/services/analytics';
import { whatsappLinkFor } from '@/services/whatsapp';

const serviceLinks = [
  { label: 'Instalação de ar-condicionado', to: '/servicos/instalacao' },
  { label: 'Manutenção preventiva e corretiva', to: '/servicos/manutencao' },
  { label: 'Higienização completa', to: '/servicos/higienizacao' },
  { label: 'Climatização residencial e comercial', to: '/#servicos' },
  { label: 'Suporte técnico especializado', to: '/#servicos' },
];

export function Footer() {
  const year = new Date().getFullYear();
  const areas = confirmedAreas();
  return (
    <footer className="bg-navy-950 pb-28 pt-16 text-slate-300 lg:pb-24">
      <div className="container">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo tone="dark" size="md" />
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-slate-400">
              Instalação, manutenção e higienização de ar-condicionado para residências e empresas em {company.region.label}.
            </p>
            <p className="mt-4 text-sm font-semibold text-sky">{company.slogan}</p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">Serviços</h2>
            <ul className="mt-5 space-y-3 text-[0.95rem]">
              {serviceLinks.map((s) => (
                <li key={s.label}>
                  <Link to={s.to} className="transition-colors hover:text-white">
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">Navegação</h2>
            <ul className="mt-5 space-y-3 text-[0.95rem]">
              {navItems.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="transition-colors hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">Contato</h2>
            <ul className="mt-5 space-y-4 text-[0.95rem]">
              <li>
                <a
                  href={whatsappLinkFor('orcamento-geral')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-white"
                  onClick={() => track('whatsapp_click', { context: 'orcamento-geral', placement: 'rodape' })}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp">
                    <WhatsAppIcon className="h-[18px] w-[18px]" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-400">WhatsApp</span>
                    {company.whatsapp.display}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={company.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-white"
                  onClick={() => track('contact_click', { channel: 'instagram', placement: 'rodape' })}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/5 text-white">
                    <InstagramIcon className="h-[18px] w-[18px]" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-400">Instagram</span>@{company.instagram.handle}
                  </span>
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/5 text-white">
                  <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs text-slate-400">Região de atendimento</span>
                  {areas.length > 1 ? `${areas.map((a) => a.city).join(', ')} — ${company.region.state}` : `${company.region.label} — ${company.region.state}`}
                </span>
              </li>
              {company.openingHours && <li className="text-sm text-slate-400">{company.openingHours}</li>}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {company.name}. Todos os direitos reservados.
            {company.cnpj && <span className="block sm:inline"> CNPJ {company.cnpj}</span>}
          </p>
          <Link to="/privacidade" className="hover:text-white">
            Política de privacidade
          </Link>
        </div>
      </div>
    </footer>
  );
}
