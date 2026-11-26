import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'full';
};

/** Diálogo modal acessível baseado no elemento nativo <dialog> (foco e Esc gerenciados pelo navegador). */
export function Dialog({ open, onClose, title, children, footer, size = 'sm' }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', full: 'max-w-5xl h-[92dvh]' };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="dlg-title"
      className={`m-auto w-[calc(100%-1.5rem)] ${widths[size]} rounded-3xl bg-white p-0 text-ink shadow-lift backdrop:bg-navy/60 backdrop:backdrop-blur-sm`}
    >
      {open && (
        <div className="flex h-full max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
            <h2 id="dlg-title" className="text-lg font-extrabold text-navy">
              {title}
            </h2>
            <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-mist" aria-label="Fechar">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-6 py-4 sm:flex-row sm:justify-end">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

type ConfirmProps = {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel, danger }: ConfirmProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <button type="button" onClick={onCancel} className="min-h-[46px] rounded-xl border border-slate-300 px-5 font-bold text-navy hover:bg-mist">
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[46px] rounded-xl px-5 font-bold text-white ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand hover:bg-brand-600'}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="text-[0.95rem] leading-relaxed text-ink-muted">{message}</div>
    </Dialog>
  );
}
