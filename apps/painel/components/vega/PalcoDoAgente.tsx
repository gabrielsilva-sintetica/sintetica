'use client';

// Palco do agente no chat: o núcleo animado do A6 (agent-core, com alfa) no estado do turno
// (repouso, pensando ou despachando) e o monograma vivo do Vega no centro.
import React from 'react';
import { NOME_DA_FERRAMENTA, VegaMarca, useVega, type Ferramenta } from '@painel/vega';
import estilos from './vega-no-painel.module.css';

export type EstadoDoPalco = 'idle' | 'thinking' | 'dispatching';

export function PalcoDoAgente({
  estado,
  ferramenta,
}: {
  estado: EstadoDoPalco;
  ferramenta: Ferramenta | null;
}) {
  const vega = useVega();
  const parado = vega.reduzido;
  const legenda =
    estado === 'dispatching' && ferramenta ? (
      <>
        Vega roteando para <strong>{NOME_DA_FERRAMENTA[ferramenta]}</strong>
      </>
    ) : estado === 'thinking' ? (
      <>
        Vega <strong>pensando</strong>…
      </>
    ) : (
      <>
        Vega <strong>pronto</strong>
      </>
    );
  return (
    <div className={estilos.palco} data-testid="palco-do-agente" data-estado={estado}>
      {parado ? (
        <img src={`/painel/agent/agent-core-${estado}.webp`} alt="" className={estilos.palcoNucleo} width={220} height={220} />
      ) : (
        <video
          key={estado}
          className={estilos.palcoNucleo}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={`/painel/agent/agent-core-${estado}.webp`}
          aria-hidden="true"
        >
          <source src={`/painel/agent/agent-core-${estado}.webm`} type="video/webm" />
        </video>
      )}
      <div className={estilos.palcoMarca}>
        <VegaMarca modo="monograma" estado={vega.estado} tamanho={64} decorativo />
      </div>
      <p className={estilos.palcoLegenda} aria-live="polite">
        {legenda}
      </p>
    </div>
  );
}
