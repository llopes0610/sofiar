import type { ReactNode } from 'react';

type Props = {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  id?: string;
};

export function SectionHeading({ eyebrow, title, lead, align = 'left', tone = 'light', id }: Props) {
  const center = align === 'center';
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className={`eyebrow ${tone === 'dark' ? 'eyebrow-light' : ''} ${center ? 'justify-center' : ''}`}>{eyebrow}</p>
      <h2 id={id} className={`h2 mt-4 ${tone === 'dark' ? '!text-white' : ''}`}>
        {title}
      </h2>
      {lead && <p className={`lead mt-5 ${tone === 'dark' ? '!text-slate-300' : ''}`}>{lead}</p>}
    </div>
  );
}
