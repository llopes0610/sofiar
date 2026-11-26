import { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenLine } from 'lucide-react';

type Props = {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
};

/** Proporção fixa (60 × 22 mm no PDF). */
const W = 600;
const H = 220;

/**
 * Assinatura manuscrita em canvas (toque, caneta ou mouse).
 * Importante: é apenas uma imagem da assinatura, não uma assinatura digital certificada.
 */
export function SignaturePad({ label, value, onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const dirty = useRef(false);
  const [hasInk, setHasInk] = useState(!!value);

  const ctx = () => canvasRef.current?.getContext('2d') ?? null;

  // Restaura a assinatura existente (ex.: ao voltar para edição).
  useEffect(() => {
    // Mudança originada do próprio traço: o canvas já está correto.
    if (dirty.current) {
      dirty.current = false;
      return;
    }
    const c = ctx();
    if (!c) return;
    c.clearRect(0, 0, W, H);
    setHasInk(!!value);
    if (value) {
      const img = new Image();
      img.onload = () => c.drawImage(img, 0, 0, W, H);
      img.src = value;
    }
  }, [value]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
    const c = ctx();
    if (c) {
      c.fillStyle = '#071B33';
      c.beginPath();
      c.arc(last.current.x, last.current.y, 1.6, 0, Math.PI * 2);
      c.fill();
    }
    setHasInk(true);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    const c = ctx();
    if (!c) return;
    const p = pos(e);
    const pressure = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
    c.strokeStyle = '#071B33';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 2.2 + pressure * 2.4;
    c.beginPath();
    c.moveTo(last.current.x, last.current.y);
    c.lineTo(p.x, p.y);
    c.stroke();
    last.current = p;
  };

  const end = useCallback(() => {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    dirty.current = true;
    const canvas = canvasRef.current;
    if (canvas) onChange(canvas.toDataURL('image/png'));
  }, [onChange]);

  const clear = () => {
    ctx()?.clearRect(0, 0, W, H);
    setHasInk(false);
    dirty.current = value !== ''; // só haverá efeito se o valor realmente mudar
    onChange('');
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[0.82rem] font-bold text-navy">{label}</span>
        <button type="button" onClick={clear} disabled={!hasInk} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold text-ink-muted hover:text-red-600 disabled:opacity-40">
          <Eraser className="h-4 w-4" aria-hidden="true" />
          Limpar
        </button>
      </div>
      <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          aria-label={`${label}: área para assinar com o dedo, caneta ou mouse`}
          role="img"
          className="block aspect-[600/220] w-full cursor-crosshair touch-none select-none"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
        />
        {!hasInk && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-sm font-semibold text-slate-400">
            <PenLine className="h-4 w-4" aria-hidden="true" />
            Assine aqui
          </span>
        )}
        <span className="pointer-events-none absolute inset-x-8 bottom-8 h-px bg-slate-300" aria-hidden="true" />
      </div>
    </div>
  );
}
