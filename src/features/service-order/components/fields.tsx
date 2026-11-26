import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { formatBRL } from '../utils/money';

export const inputCls =
  'block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-[16px] text-ink placeholder:text-slate-400 shadow-[0_1px_0_rgba(7,27,51,0.03)] transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 aria-[invalid=true]:border-red-400 aria-[invalid=true]:ring-red-100 disabled:bg-slate-50 sm:text-[15px]';

type FieldProps = {
  label: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string; 'aria-required'?: boolean }) => ReactNode;
};

/** Rótulo + campo + mensagens, com associação acessível (label/aria-describedby). */
export function Field({ label, required, error, hint, className = '', children }: FieldProps) {
  const id = useId();
  const describedBy = [error ? `${id}-err` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[0.82rem] font-bold text-navy">
        {label}
        {required && (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy, 'aria-required': required || undefined })}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-xs font-semibold text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className = '', ...props }, ref) {
  return <input ref={ref} className={`${inputCls} ${className}`} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className = '', rows = 3, ...props }, ref) {
  return <textarea ref={ref} rows={rows} className={`${inputCls} min-h-[88px] resize-y leading-relaxed ${className}`} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className = '', children, ...props }, ref) {
  return (
    <select ref={ref} className={`${inputCls} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23475569' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10 ${className}`} {...props}>
      {children}
    </select>
  );
});

type MoneyInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: number;
  onChange: (cents: number) => void;
};

/** Campo monetário: digita-se apenas números e o valor é formatado em R$ automaticamente (centavos inteiros). */
export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(function MoneyInput({ value, onChange, className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className={`${inputCls} text-right tabular-nums ${className}`}
      value={formatBRL(value || 0)}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 11);
        onChange(digits ? parseInt(digits, 10) : 0);
      }}
      onFocus={(e) => requestAnimationFrame(() => e.target.setSelectionRange(e.target.value.length, e.target.value.length))}
      {...props}
    />
  );
});

type SectionProps = {
  id: string;
  step: number;
  title: string;
  description?: string;
  icon: LucideIcon;
  children: ReactNode;
  aside?: ReactNode;
};

export function FormSection({ id, step, title, description, icon: Icon, children, aside }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-7">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-navy px-1 text-[10px] font-extrabold text-white">
              {step}
            </span>
          </span>
          <div>
            <h2 id={`${id}-t`} className="text-lg font-extrabold tracking-tight text-navy">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
          </div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function SmallButton({
  children,
  icon: Icon,
  tone = 'default',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: LucideIcon; tone?: 'default' | 'danger' | 'primary' }) {
  const tones = {
    default: 'border-slate-300 bg-white text-navy hover:border-brand hover:text-brand',
    danger: 'border-transparent bg-transparent text-red-600 hover:bg-red-50',
    primary: 'border-brand bg-brand-50 text-brand hover:bg-brand hover:text-white',
  };
  return (
    <button type="button" className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition ${tones[tone]} ${className}`} {...props}>
      {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
