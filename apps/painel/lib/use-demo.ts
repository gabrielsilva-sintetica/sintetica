'use client';

import { useSyncExternalStore } from 'react';
import { emDemonstracao } from './demo';
import { mockMarcado, subscribeMock } from './mock-flag';

const semAssinatura = () => () => {};

/** true quando a chave de demonstração está ligada (no servidor é sempre false, para a hidratação bater). */
export function useEmDemonstracao(): boolean {
  return useSyncExternalStore(semAssinatura, emDemonstracao, () => false);
}

/** true quando a chave está ligada OU o BFF avisou (X-Painel-Mock) que devolveu dado de exemplo. */
export function useDadosDeDemonstracao(): boolean {
  const chave = useEmDemonstracao();
  const marcadoPeloBff = useSyncExternalStore(subscribeMock, mockMarcado, () => false);
  return chave || marcadoPeloBff;
}
