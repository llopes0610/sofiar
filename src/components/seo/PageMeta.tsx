import { useEffect } from 'react';
import { absoluteUrl, DEFAULT_OG_IMAGE, type PageMeta as Meta } from '@/config/seo';

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

/**
 * Atualiza os metadados durante a navegação no cliente (SPA).
 * O HTML inicial de cada rota já vem com as tags corretas da pré-renderização.
 */
export function PageMeta({ meta }: { meta: Meta }) {
  useEffect(() => {
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    if (meta.noindex) return;
    const canonical = absoluteUrl(meta.path);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', absoluteUrl(meta.image ?? DEFAULT_OG_IMAGE));
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
  }, [meta]);
  return null;
}
