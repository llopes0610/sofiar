import { useCallback, useEffect, useRef, useState } from 'react';
import type { ServiceOrder } from '../schemas/serviceOrder';

const KEY = 'sofiar-os-rascunho';

/**
 * Rascunho temporário em sessionStorage (apagado ao fechar a aba).
 * Por privacidade, NÃO guarda CPF/CNPJ, fotografias nem assinaturas.
 */
export function stripSensitive(os: ServiceOrder): ServiceOrder {
  return {
    ...os,
    client: { ...os.client, document: '' },
    photos: [],
    signatures: { client: '', clientName: os.signatures?.clientName ?? '', technician: '' },
  };
}

function read(): ServiceOrder | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ServiceOrder) : null;
  } catch {
    return null;
  }
}

function remove() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* armazenamento indisponível */
  }
}

export function useDraft() {
  const [pending, setPending] = useState<ServiceOrder | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [ready, setReady] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setPending(read());
    setReady(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  /** Salva com atraso (debounce). Não sobrescreve um rascunho pendente de decisão. */
  const save = useCallback(
    (values: ServiceOrder) => {
      if (!ready || pending) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        try {
          sessionStorage.setItem(KEY, JSON.stringify(stripSensitive(values)));
          setSavedAt(new Date());
        } catch {
          /* cota excedida ou modo privado */
        }
      }, 700);
    },
    [ready, pending],
  );

  const dismiss = useCallback(() => {
    remove();
    setPending(null);
  }, []);

  const accept = useCallback(() => setPending(null), []);

  const clear = useCallback(() => {
    window.clearTimeout(timer.current);
    remove();
    setPending(null);
    setSavedAt(null);
  }, []);

  return { pending, accept, dismiss, clear, save, savedAt };
}
