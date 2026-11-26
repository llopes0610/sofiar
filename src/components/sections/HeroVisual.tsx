import { AirVent, ShieldCheck, SprayCan } from 'lucide-react';
import { company } from '@/config/company';
import { LogoSymbol } from '@/components/brand/Logo';

/**
 * Composição visual do hero. Quando houver uma foto real configurada em
 * company.heroImage, ela é exibida. Caso contrário, usa uma ilustração vetorial
 * original (sem imagens de banco apresentadas como trabalho da empresa).
 */
export function HeroVisual() {
  const photo = company.heroImage;
  if (photo) {
    return (
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-lift">
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          fetchPriority="high"
          decoding="async"
          className="aspect-[4/5] h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[540px]" aria-hidden="true">
      <div className="relative aspect-[5/5.2] overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-navy-800 to-navy-900">
        {/* parede/linhas de grade */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 500 520" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
            </pattern>
            <linearGradient id="unit" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#E6EEF6" />
            </linearGradient>
            <radialGradient id="glow" cx="0.5" cy="0.35" r="0.6">
              <stop offset="0" stopColor="#00B8F0" stopOpacity="0.22" />
              <stop offset="1" stopColor="#00B8F0" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="500" height="520" fill="url(#grid)" />
          <rect width="500" height="520" fill="url(#glow)" />

          {/* unidade interna split */}
          <g transform="translate(70 92)">
            <rect x="0" y="0" width="360" height="112" rx="22" fill="url(#unit)" />
            <rect x="0" y="80" width="360" height="32" rx="0" fill="#D8E3EE" opacity="0.55" />
            <path d="M22 92 H338" stroke="#B4C4D6" strokeWidth="3" strokeLinecap="round" />
            <path d="M34 101 H326" stroke="#C7D4E2" strokeWidth="2" strokeLinecap="round" />
            <circle cx="322" cy="30" r="4" fill="#00B8F0" />
            <rect x="24" y="24" width="70" height="8" rx="4" fill="#E1E9F2" />
          </g>

          {/* fluxo de ar */}
          <g fill="none" strokeLinecap="round">
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M${110 + i * 62} 220 C ${100 + i * 62} 300, ${170 + i * 58} 330, ${150 + i * 60} 430`}
                stroke={i % 2 ? '#0077CC' : '#00B8F0'}
                strokeOpacity={0.75 - i * 0.08}
                strokeWidth="3.5"
                strokeDasharray="14 18"
                className="animate-air-flow"
                style={{ animationDelay: `${i * -1.1}s` }}
              />
            ))}
          </g>
        </svg>

        {/* cartões flutuantes */}
        <div className="absolute left-5 top-[54%] flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white backdrop-blur-md sm:left-8">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky/20 text-sky">
            <AirVent className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold">Instalação</span>
        </div>
        <div className="absolute right-5 top-[40%] flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white backdrop-blur-md sm:right-8">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky/20 text-sky">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold">Manutenção</span>
        </div>
        <div className="absolute bottom-[27%] right-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white backdrop-blur-md sm:right-16">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky/20 text-sky">
            <SprayCan className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold">Higienização</span>
        </div>

        <div className="absolute inset-x-5 bottom-5 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-lift sm:inset-x-8 sm:bottom-8">
          <LogoSymbol className="h-12 w-12 shrink-0" />
          <div className="min-w-0">
            <p className="text-[0.95rem] font-extrabold leading-tight text-navy">Conforto térmico em boas mãos</p>
            <p className="mt-0.5 text-sm text-ink-muted">Residencial e comercial · {company.region.label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
