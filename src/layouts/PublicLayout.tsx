import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'framer-motion';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConversionBar } from '@/components/layout/ConversionBar';
import { ScrollManager } from '@/components/layout/ScrollManager';
import { initAnalytics } from '@/services/analytics';

/** Recursos de animação carregados sob demanda (fora do bundle inicial). */
const loadFeatures = () => import('./motionFeatures').then((r) => r.default);

export function PublicLayout() {
  useEffect(() => initAnalytics(), []);
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-navy"
        >
          Pular para o conteúdo
        </a>
        <ScrollManager />
        <Header />
        <main id="conteudo">
          <Outlet />
        </main>
        <Footer />
        <ConversionBar />
      </MotionConfig>
    </LazyMotion>
  );
}
