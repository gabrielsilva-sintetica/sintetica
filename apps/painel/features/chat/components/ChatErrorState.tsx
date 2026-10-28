'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';
import { VegaMascara } from '@painel/vega';
import c from '../chat.module.css';

interface ChatErrorStateProps {
  titulo: string;
  mensagem: string;
  onRetry: () => void;
}

/** Estado de erro do chat: o Vega parado, rótulo de erro, texto claro e "Tentar de novo". Nunca mostra conversa de exemplo no lugar. */
export const ChatErrorState: React.FC<ChatErrorStateProps> = ({ titulo, mensagem, onRetry }) => (
  <div data-testid="chat-error-state" role="alert" className={c.erroGeral}>
    <div className={c.erroRosto} aria-hidden="true">
      <VegaMascara tamanho={56} decorativo />
    </div>
    <p className={c.erroRotulo}>[Erro / Conexão]</p>
    <h2 className={c.erroTitulo}>{titulo}</h2>
    <p className={c.erroTexto}>{mensagem}</p>
    <button type="button" data-testid="chat-error-retry-btn" className={c.botaoSite} onClick={onRetry}>
      <span>Tentar de novo</span>
      <span className={c.botaoSeta} aria-hidden="true">
        <RefreshCw size={13} />
      </span>
    </button>
  </div>
);
