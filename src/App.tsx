import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import Home from '@/pages/Home';
import Installation from '@/pages/Installation';
import Maintenance from '@/pages/Maintenance';
import Cleaning from '@/pages/Cleaning';
import Privacy from '@/pages/Privacy';
import NotFound from '@/pages/NotFound';

/**
 * Ferramenta interna de OS: carregada sob demanda (code splitting), em chunk
 * separado, sem impactar o bundle do site público.
 */
const ServiceOrder = lazy(() => import('@/pages/ServiceOrder'));

function OsFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist text-sm font-semibold text-ink-muted" role="status">
      Carregando ferramenta de OS…
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/servicos/instalacao" element={<Installation />} />
        <Route path="/servicos/manutencao" element={<Maintenance />} />
        <Route path="/servicos/higienizacao" element={<Cleaning />} />
        <Route path="/privacidade" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route
        path="/os/*"
        element={
          <Suspense fallback={<OsFallback />}>
            <ServiceOrder />
          </Suspense>
        }
      />
    </Routes>
  );
}
