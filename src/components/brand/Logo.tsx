import { PALETTES, ROOF_PATH, WAVE_TOP_PATH, WAVE_BOTTOM_PATH, ROOF_STROKE, WAVE_STROKE, FLAKE_STROKE, snowflakePath, SYMBOL_VIEWBOX } from '@/assets/brand/mark';

type Tone = 'light' | 'dark' | 'mono' | 'monoWhite';

const FLAKE = snowflakePath();

export function LogoSymbol({ tone = 'light', className = 'h-10 w-10', title }: { tone?: Tone; className?: string; title?: string }) {
  const p = PALETTES[tone];
  return (
    <svg viewBox={SYMBOL_VIEWBOX} className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d={ROOF_PATH} fill="none" stroke={p.roof} strokeWidth={ROOF_STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d={FLAKE} fill="none" stroke={p.flake} strokeWidth={FLAKE_STROKE} strokeLinecap="round" />
      <path d={WAVE_TOP_PATH} fill="none" stroke={p.waveTop} strokeWidth={WAVE_STROKE} strokeLinecap="round" />
      <path d={WAVE_BOTTOM_PATH} fill="none" stroke={p.waveBottom} strokeWidth={WAVE_STROKE} strokeLinecap="round" />
    </svg>
  );
}

/** Logo horizontal: símbolo + nome. O texto usa a fonte Manrope do site. */
export function Logo({ tone = 'light', size = 'md', className = '' }: { tone?: Tone; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const dark = tone === 'dark' || tone === 'monoWhite';
  const sizes = {
    sm: { sym: 'h-9 w-9', name: 'text-[1.35rem]', sub: 'text-[0.52rem]' },
    md: { sym: 'h-11 w-11', name: 'text-[1.6rem]', sub: 'text-[0.6rem]' },
    lg: { sym: 'h-14 w-14', name: 'text-[2.1rem]', sub: 'text-[0.75rem]' },
  }[size];
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoSymbol tone={tone} className={`${sizes.sym} shrink-0`} />
      <span className="flex flex-col leading-none">
        <span className={`${sizes.name} font-extrabold tracking-[-0.03em] ${dark ? 'text-white' : 'text-navy'}`}>Sofiar</span>{' '}
        <span
          className={`${sizes.sub} mt-[0.2em] font-bold uppercase tracking-[0.26em] ${
            tone === 'mono' ? 'text-navy' : tone === 'monoWhite' ? 'text-white' : dark ? 'text-sky' : 'text-brand'
          }`}
        >
          Refrigeração
        </span>
      </span>
    </span>
  );
}
