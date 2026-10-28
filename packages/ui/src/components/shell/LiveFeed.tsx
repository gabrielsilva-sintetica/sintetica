'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { Badge } from '../primitives/Badge';
import { StatusDot } from '../primitives/StatusDot';

export interface FeedEvent {
  seq: number;
  type: string;
  source: string;
  summary: string;
  timestamp: string;
  status?: 'ok' | 'danger' | 'accent' | 'idle';
}

export interface LiveFeedProps {
  events: FeedEvent[];
  maxItems?: number;
  className?: string;
}

// A hora sai no fuso do navegador e só depois de montar: no servidor (outro fuso, outro instante) o texto não bateria
// com o do cliente e a hidratação quebraria (erro #418 do React). O marcador tem a mesma largura de HH:MM:SS.
const HoraDoEvento: React.FC<{ timestamp: string }> = ({ timestamp }) => {
  const [hora, setHora] = useState<string | null>(null);
  useEffect(() => {
    setHora(new Date(timestamp).toLocaleTimeString('pt-BR', { hour12: false }));
  }, [timestamp]);
  return (
    <time
      dateTime={timestamp}
      style={{
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-muted)',
        whiteSpace: 'nowrap',
      }}
    >
      {hora ?? '--:--:--'}
    </time>
  );
};

export const LiveFeed: React.FC<LiveFeedProps> = ({ events, maxItems = 20, className }) => {
  const displayEvents = events.slice(0, maxItems);

  return (
    <div
      className={cn('s-card', className)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: 0,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: 'var(--pad-sm) var(--pad-md)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-surface)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StatusDot status="accent" pulse />
          <span style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Fluxo de Eventos em Tempo Real
          </span>
        </div>
        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          {events.length} recebidos
        </span>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--pad-sm) var(--pad-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {displayEvents.length === 0 ? (
          <div
            style={{
              padding: 'var(--pad-xl) 0',
              textAlign: 'center',
              color: 'var(--text-faint)',
              fontSize: 'var(--step--1)',
            }}
          >
            Aguardando eventos do canal SSE...
          </div>
        ) : (
          displayEvents.map((evt) => (
            <div
              key={`${evt.seq}-${evt.timestamp}`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-raised)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--step--1)',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Badge variant={evt.status === 'ok' ? 'ok' : evt.status === 'danger' ? 'danger' : 'accent'}>
                    {evt.type}
                  </Badge>
                  <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-soft)' }}>
                    {evt.source}
                  </span>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    #{evt.seq}
                  </span>
                </div>
                {/* Texto puro para segurança (invariante: sem HTML bruto) */}
                <p
                  style={{
                    color: 'var(--text-primary)',
                    fontSize: 'var(--step--1)',
                    wordBreak: 'break-word',
                  }}
                >
                  {evt.summary}
                </p>
              </div>

              <HoraDoEvento timestamp={evt.timestamp} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};
