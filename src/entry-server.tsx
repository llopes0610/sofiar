import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { pages, type PageMeta } from '@/config/seo';
import { renderHead } from '@/components/seo/head';
import { company } from '@/config/company';

/** Rotas públicas pré-renderizadas em HTML estático no build. */
export const prerenderRoutes: { url: string; meta: PageMeta; file: string }[] = [
  { url: '/', meta: pages.home, file: 'index.html' },
  { url: '/servicos/instalacao', meta: pages.installation, file: 'servicos/instalacao.html' },
  { url: '/servicos/manutencao', meta: pages.maintenance, file: 'servicos/manutencao.html' },
  { url: '/servicos/higienizacao', meta: pages.cleaning, file: 'servicos/higienizacao.html' },
  { url: '/privacidade', meta: pages.privacy, file: 'privacidade.html' },
  { url: '/pagina-nao-encontrada', meta: pages.notFound, file: '404.html' },
];

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}

export { renderHead, pages, company };
