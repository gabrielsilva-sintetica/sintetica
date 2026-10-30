'use client';

// Ganchos da seção Clientes. Cada um busca pela API e se atualiza sozinho quando chega evento ao vivo `client`
// (o Vega ou o Grok gravou cliente, negócio, atividade ou rotina) ou `task` (tarefa de um projeto do cliente andou).

import { useCallback, useEffect, useRef } from 'react';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { buscarCarteira, buscarCliente, buscarCrm, buscarRotinas } from './api';
import type { Cliente, ClienteDetalhe, NegocioDoCrm, Rotina } from './types';

/** Refaz a busca em silêncio (sem piscar a tela) quando chega um dos tipos de evento, agrupando rajadas. */
export function useAtualizarAoVivo(refresh: () => void, tipos: string[]) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const agendar = useCallback(() => {
    if (timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      refresh();
    }, 500);
  }, [refresh]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useLiveStream({
    onEvent: (ev) => {
      if (tipos.includes(ev.type)) agendar();
    },
    onResync: agendar,
  });
}

export function useCarteira() {
  const r = useResource<Cliente[]>({ load: buscarCarteira });
  useAtualizarAoVivo(r.refresh, ['client', 'task']);
  return r;
}

export function useCliente(slug: string) {
  const load = useCallback((signal: AbortSignal) => buscarCliente(slug, signal), [slug]);
  const r = useResource<ClienteDetalhe>({ load, key: slug });
  useAtualizarAoVivo(r.refresh, ['client', 'task', 'run']);
  return r;
}

export function useCrm() {
  const r = useResource<NegocioDoCrm[]>({ load: buscarCrm });
  useAtualizarAoVivo(r.refresh, ['client']);
  return r;
}

export function useRotinas() {
  const r = useResource<Rotina[]>({ load: buscarRotinas });
  useAtualizarAoVivo(r.refresh, ['client']);
  return r;
}
