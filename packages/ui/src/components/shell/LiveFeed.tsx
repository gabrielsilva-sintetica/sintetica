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
    <time dateTime={timestamp} className="s-feed__hora">
      {hora ?? '--:--:--'}
    </time>
  );
};

export const LiveFeed: React.FC<LiveFeedProps> = ({ events, maxItems = 20, className }) => {
  const displayEvents = events.slice(0, maxItems);

  return (
    <div className={cn('s-card', 's-feed', className)}>
      <div className="s-feed__topo">
        <div className="s-feed__titulo">
          <StatusDot status="accent" pulse />
          <span>Fluxo de Eventos em Tempo Real</span>
        </div>
        <span className="s-feed__conta">{events.length} recebidos</span>
      </div>

      <div className="s-feed__lista">
        {displayEvents.length === 0 ? (
          <div className="s-feed__vazio">Aguardando eventos do canal SSE...</div>
        ) : (
          displayEvents.map((evt) => (
            <div key={`${evt.seq}-${evt.timestamp}`} className="s-feed__item" data-tom={evt.status ?? 'accent'}>
              <div className="s-feed__corpo">
                <div className="s-feed__linha">
                  <Badge variant={evt.status === 'ok' ? 'ok' : evt.status === 'danger' ? 'danger' : 'accent'}>{evt.type}</Badge>
                  <span className="s-feed__fonte">{evt.source}</span>
                  <span className="s-feed__seq">#{evt.seq}</span>
                </div>
                {/* Texto puro para segurança (invariante: sem HTML bruto) */}
                <p className="s-feed__resumo">{evt.summary}</p>
              </div>

              <HoraDoEvento timestamp={evt.timestamp} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};
