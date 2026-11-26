import { analyticsConfig, type AnalyticsEvent } from '@/config/analytics';

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const isInternalRoute = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/os');

let loaded = false;

/**
 * Carrega o gtag.js somente se a configuração estiver ativa e fora da área interna.
 * Chamado uma vez na inicialização do site público.
 */
export function initAnalytics(): void {
  if (loaded || typeof window === 'undefined') return;
  if (!analyticsConfig.enabled || isInternalRoute()) return;
  const ids = [analyticsConfig.ga4MeasurementId, analyticsConfig.googleAdsId].filter(Boolean);
  if (ids.length === 0) return;

  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  ids.forEach((id) => window.gtag!('config', id, { anonymize_ip: true }));

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids[0])}`;
  document.head.appendChild(s);
}

/**
 * Dispara um evento de conversão. Nunca envie dados pessoais (nome, telefone,
 * CPF etc.) nos parâmetros — apenas contexto (origem do clique, serviço).
 */
export function track(event: AnalyticsEvent, params: Params = {}): void {
  if (typeof window === 'undefined' || isInternalRoute()) return;
  if (analyticsConfig.debug) console.info('[analytics]', event, params);
  if (!analyticsConfig.enabled || !window.gtag) return;
  window.gtag('event', event, params);
  const label = analyticsConfig.adsConversionLabels[event];
  if (analyticsConfig.googleAdsId && label) {
    window.gtag('event', 'conversion', { send_to: `${analyticsConfig.googleAdsId}/${label}` });
  }
}
