'use client';

// O Vega pensando: a máscara animada (contrato 10) numa cápsula de luz, com a camada e o modelo quando vierem.
import React from 'react';
import { VegaMascara } from '@painel/vega';
import c from '../chat.module.css';

interface ChatLoadingStateProps {
  /** Ex.: "Manager (claude-opus-5-5)". Sem isto, só o nome do Vega. */
  etiqueta?: string;
}

export const ChatLoadingState: React.FC<ChatLoadingStateProps> = ({ etiqueta }) => {
  return (
    <div data-testid="chat-loading-state" role="status" aria-label="Vega gerando resposta..." className={c.carregando}>
      <VegaMascara tamanho={30} decorativo animado />
      <div className={c.carregandoTexto}>
        <span className={c.carregandoNome}>VEGA</span>
        {etiqueta ? <span className={c.carregandoEtiqueta}>{etiqueta}</span> : null}
        <span className={c.carregandoFrase}>pensando e consultando as ferramentas</span>
        <span className={c.pontos} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
};
