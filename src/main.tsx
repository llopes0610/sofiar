import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/manrope/wght.css';
import '@/styles/index.css';
import App from './App';

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Páginas públicas chegam pré-renderizadas (SEO): hidratamos o HTML existente.
// A rota interna /os é renderizada apenas no cliente.
if (container.hasChildNodes() && !window.location.pathname.startsWith('/os')) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
