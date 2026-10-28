'use client';

// Liga o turno do chat ao humor do Vega (do layout): pensa enquanto a resposta chega, roteia quando despacha
// para uma ferramenta, conclui quando o turno fecha e mostra o erro quando a resposta falha.
import { useEffect, useRef } from 'react';
import { useVega, type Ferramenta } from '@painel/vega';
import type { AgentTarget } from '@/features/chat/types';

const FERRAMENTA_DO_ALVO: Record<AgentTarget, Ferramenta> = {
  grok: 'grok_bot',
  claude_code: 'claude_code',
  cursor: 'cursor_cloud',
  antigravity: 'antigravity',
  colab: 'colab',
};

export function ferramentaDoAlvo(alvo: AgentTarget | null | undefined): Ferramenta | null {
  return alvo ? FERRAMENTA_DO_ALVO[alvo] ?? null : null;
}

export function useVegaDoChat({
  transmitindo,
  despachando,
  comErro,
}: {
  transmitindo: boolean;
  despachando: boolean;
  comErro: boolean;
}) {
  const vega = useVega();
  const antes = useRef({ transmitindo: false, despachando: false, comErro: false });

  useEffect(() => {
    const a = antes.current;
    if (transmitindo && !a.transmitindo) vega.sinalizar('pensando', null);
    if (!transmitindo && a.transmitindo) {
      vega.limpar('pensando');
      vega.limpar('roteando');
      if (!comErro) vega.sinalizar('concluido', 1600);
    }
    if (despachando && !a.despachando) vega.sinalizar('roteando', null);
    if (!despachando && a.despachando) vega.limpar('roteando');
    if (comErro && !a.comErro) vega.sinalizar('erro', 2400);
    antes.current = { transmitindo, despachando, comErro };
  }, [transmitindo, despachando, comErro, vega]);
}
