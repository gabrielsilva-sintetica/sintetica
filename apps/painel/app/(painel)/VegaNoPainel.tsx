'use client';

// O Vega em todas as telas (roteiro de adoção de docs/integracoes/painel-vega.md §3): reage aos eventos reais do
// contrato 02 que chegam pelo SSE e mostra o estado na aba (ícone; prefixo de pendência no título da tela). Na rota
// /vega a própria página tem o seu Vega, então aqui ele fica quieto para não haver dois donos do ícone e do título.
import React, { useEffect } from 'react';
import { VegaAvatar, VegaFala, tituloComPendencias, useVega, useVegaFavicon } from '@painel/vega';
import { useLiveStream } from '../../lib/use-live-stream';
import { paraEventoVivo } from '../../lib/vega-ao-vivo';
import { pedirSom } from '../../lib/sons';

export function VegaNoPainel({ ativo, aoVivo, rota }: { ativo: boolean; aoVivo: boolean; rota: string }) {
  const vega = useVega();
  useLiveStream({
    enabled: ativo && aoVivo,
    maxEvents: 1,
    onEvent: (e) => {
      const evento = paraEventoVivo(e);
      if (!evento) return;
      vega.reagir(evento);
      // o que pede você soa como sonar: bloqueio, limite de conta, erro crítico
      if (evento.type === 'blocked' || evento.type === 'account_limit_reached' || (evento.type === 'error' && evento.severity === 'critical')) {
        pedirSom('sonar');
      }
    },
  });
  useVegaFavicon(vega.estado, ativo);
  useEffect(() => {
    if (!ativo || typeof document === 'undefined') return;
    document.title = tituloComPendencias(document.title, vega.pendencias);
    return () => {
      document.title = tituloComPendencias(document.title, 0);
    };
  }, [ativo, vega.pendencias, rota]);
  return null;
}

/** Avatar e fala do Vega no cabeçalho do AppShell (fora da rota /vega). */
export function VegaNoCabecalho() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <VegaFala />
      <VegaAvatar tamanho={32} />
    </div>
  );
}
