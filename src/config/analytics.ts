/**
 * Configuração de analytics. Por padrão, NADA é carregado.
 *
 * Para ativar o Google Analytics 4 / Google Ads:
 *  1. Defina a política de privacidade e o aviso de cookies adequados (LGPD).
 *  2. Preencha os IDs abaixo e altere `enabled` para true.
 *
 * A área interna (/os) nunca carrega rastreadores, independentemente desta configuração.
 */
export const analyticsConfig = {
  enabled: false,
  /** Ex.: 'G-XXXXXXXXXX' */
  ga4MeasurementId: '',
  /** Ex.: 'AW-XXXXXXXXX' */
  googleAdsId: '',
  /** Rótulos de conversão do Google Ads por evento, ex.: { whatsapp_click: 'AbCdEf123' } */
  adsConversionLabels: {} as Partial<Record<AnalyticsEvent, string>>,
  /** Exibe os eventos no console em desenvolvimento. */
  debug: import.meta.env.DEV,
};

export type AnalyticsEvent = 'whatsapp_click' | 'service_click' | 'quote_request' | 'contact_click';
