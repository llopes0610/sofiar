import { PageMeta } from '@/components/seo/PageMeta';
import { pages } from '@/config/seo';
import ServiceOrderPage from '@/features/service-order/ServiceOrderPage';

/**
 * Rota interna /os — fora do menu público e do sitemap, com noindex.
 * Atenção: uma rota "oculta" NÃO é autenticação. Veja middleware.ts e o README
 * para ativar a proteção por senha validada no servidor.
 */
export default function ServiceOrder() {
  return (
    <>
      <PageMeta meta={pages.serviceOrder} />
      <ServiceOrderPage />
    </>
  );
}
