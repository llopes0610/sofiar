import { m } from 'framer-motion';
import type { ReactNode } from 'react';

type Props = { children: ReactNode; delay?: number; className?: string; y?: number; as?: 'div' | 'li' };

/** Entrada suave ao rolar a página. Respeita "reduzir movimento" via MotionConfig. */
export function Reveal({ children, delay = 0, className, y = 18, as = 'div' }: Props) {
  const Comp = as === 'li' ? m.li : m.div;
  return (
    <Comp
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}
