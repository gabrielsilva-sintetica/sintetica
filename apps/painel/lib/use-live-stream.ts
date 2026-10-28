'use client';

import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { StreamEventPayload } from './api-client';
import { getStreamHub, type StreamSnapshot, type StreamStatus } from './stream-hub';

export interface UseLiveStreamOptions {
  url?: string;
  /** Eventos de exemplo (só a demonstração passa isto). */
  initialEvents?: StreamEventPayload[];
  /** Chamado uma vez por evento novo (sem repetição). Pode mudar a cada render sem reconectar. */
  onEvent?: (event: StreamEventPayload) => void;
  /** Chamado quando o fluxo volta depois de uma queda: a tela deve refazer a busca para não perder o que passou. */
  onResync?: () => void;
  maxEvents?: number;
  /** false = não abre conexão (ex.: demonstração). */
  enabled?: boolean;
}

const SNAPSHOT_DO_SERVIDOR: StreamSnapshot = { events: [], status: 'idle', lastEventId: 0 };
const ENVIO_VAZIO: StreamEventPayload[] = [];

export function useLiveStream({
  url = '/api/stream',
  initialEvents = ENVIO_VAZIO,
  onEvent,
  onResync,
  maxEvents = 50,
  enabled = true,
}: UseLiveStreamOptions = {}): { events: StreamEventPayload[]; status: StreamStatus; lastEventId: number } {
  const hub = getStreamHub(url);

  const onEventRef = useRef(onEvent);
  const onResyncRef = useRef(onResync);
  useEffect(() => {
    onEventRef.current = onEvent;
    onResyncRef.current = onResync;
  });

  useEffect(() => {
    if (!enabled) return;
    const offEvento = hub.onEvent((e) => onEventRef.current?.(e));
    const offResync = hub.onResync(() => onResyncRef.current?.());
    const liberar = hub.retain();
    return () => {
      offEvento();
      offResync();
      liberar();
    };
  }, [hub, enabled]);

  const snap = useSyncExternalStore(hub.subscribeChange, hub.getSnapshot, () => SNAPSHOT_DO_SERVIDOR);

  const events = useMemo(
    () => (initialEvents.length > 0 ? [...snap.events, ...initialEvents] : snap.events).slice(0, maxEvents),
    [snap.events, initialEvents, maxEvents],
  );

  return { events, status: enabled ? snap.status : 'idle', lastEventId: snap.lastEventId };
}
