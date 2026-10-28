'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { StreamEventPayload } from './api-client';

export interface UseLiveStreamOptions {
  url?: string;
  initialEvents?: StreamEventPayload[];
  onEvent?: (event: StreamEventPayload) => void;
  maxEvents?: number;
}

export function useLiveStream({
  url = '/api/stream',
  initialEvents = [],
  onEvent,
  maxEvents = 50,
}: UseLiveStreamOptions = {}) {
  const [events, setEvents] = useState<StreamEventPayload[]>(initialEvents);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'reconnecting' | 'error'>('connecting');
  const lastEventIdRef = useRef<number>(initialEvents.length > 0 ? initialEvents[0].seq : 0);
  const reconnectAttemptsRef = useRef(0);
  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (typeof window === 'undefined') return;

    // Constrói URL com parâmetro after_seq ou conta com Last-Event-ID nativo do EventSource
    const streamUrl = new URL(url, window.location.origin);
    if (lastEventIdRef.current > 0) {
      streamUrl.searchParams.set('after_seq', String(lastEventIdRef.current));
    }

    const es = new EventSource(streamUrl.toString());
    eventSourceRef.current = es;

    es.onopen = () => {
      setStatus('connected');
      reconnectAttemptsRef.current = 0;
    };

    const handlePayload = (type: StreamEventPayload['type'], e: MessageEvent) => {
      try {
        const data = JSON.parse(e.data);
        const seq = e.lastEventId ? Number(e.lastEventId) : data.seq || lastEventIdRef.current + 1;
        lastEventIdRef.current = Math.max(lastEventIdRef.current, seq);

        const eventItem: StreamEventPayload = {
          seq,
          type,
          source: data.source || 'painel-api',
          summary: data.summary || data.message || `Evento ${type} recebido`,
          timestamp: data.timestamp || new Date().toISOString(),
          status: data.status || 'accent',
          data: data.data,
        };

        setEvents((prev) => [eventItem, ...prev].slice(0, maxEvents));
        onEvent?.(eventItem);
      } catch {
        // Ignora erros de parse pontuais
      }
    };

    // Eventos nomeados conforme Contrato 06 §3
    const eventTypes: StreamEventPayload['type'][] = [
      'event',
      'run',
      'task',
      'agent',
      'command',
      'pending_action',
      'ping',
    ];

    eventTypes.forEach((type) => {
      es.addEventListener(type, (e) => handlePayload(type, e as MessageEvent));
    });

    // Mensagens padrão
    es.onmessage = (e) => handlePayload('event', e);

    es.onerror = () => {
      es.close();
      setStatus('reconnecting');

      // Backoff exponencial para reconexão: min 1s, max 16s
      const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 16000);
      reconnectAttemptsRef.current += 1;

      setTimeout(() => {
        connect();
      }, delay);
    };
  }, [url, maxEvents, onEvent]);

  useEffect(() => {
    connect();
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [connect]);

  return {
    events,
    status,
    lastEventId: lastEventIdRef.current,
  };
}
