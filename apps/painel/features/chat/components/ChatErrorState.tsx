'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@painel/ui';

interface ChatErrorStateProps {
  titulo: string;
  mensagem: string;
  onRetry: () => void;
}

/** Estado de erro do chat: texto claro + "Tentar de novo". Nunca mostra conversa de exemplo no lugar. */
export const ChatErrorState: React.FC<ChatErrorStateProps> = ({ titulo, mensagem, onRetry }) => (
  <div
    data-testid="chat-error-state"
    role="alert"
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: 'var(--pad-xl, 34px)',
      textAlign: 'center',
    }}
  >
    <AlertTriangle size={28} color="var(--danger, #f87171)" aria-hidden="true" />
    <h2 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary, #fff)' }}>{titulo}</h2>
    <p style={{ margin: 0, maxWidth: '460px', fontSize: '13px', color: 'var(--text-soft, #c9c9d1)', lineHeight: 1.5 }}>
      {mensagem}
    </p>
    <Button data-testid="chat-error-retry-btn" variant="outline" size="sm" onClick={onRetry}>
      <RefreshCw size={13} style={{ marginRight: '6px' }} />
      Tentar de novo
    </Button>
  </div>
);
