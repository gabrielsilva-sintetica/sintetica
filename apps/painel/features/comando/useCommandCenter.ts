'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { buscarCentro, responderPendente } from './api';
import type { DadosDoCentro } from './types';
import type { StreamEventPayload } from '../../lib/api-client';
import { emDemonstracao } from '../../lib/demo';
import { mensagemDeErro } from '../../lib/http';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';

interface Carga {
  dados: DadosDoCentro;
  eventosDeExemplo: StreamEventPayload[];
}

async function carregarDemo(): Promise<Carga> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoCentro } = await import('./demonstracao');
  const { dados, eventos } = await carregarDemoCentro();
  return { dados, eventosDeExemplo: eventos };
}

async function carregar(signal: AbortSignal): Promise<Carga> {
  return { dados: await buscarCentro(signal), eventosDeExemplo: [] };
}

const SEM_EVENTOS: StreamEventPayload[] = [];

export function useCommandCenter() {
  const recurso = useResource<Carga>({ load: carregar, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { refresh, setData } = recurso;
  const [decidindo, setDecidindo] = useState<string | null>(null);
  const [erroDeAcao, setErroDeAcao] = useState<string | null>(null);

  // Qualquer mudança de agente, execução, tarefa, comando ou confirmação refaz a busca (junta rajadas).
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const atualizarEmBreve = useCallback(() => {
    if (timerRef.current) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      refresh();
    }, 800);
  }, [refresh]);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const { events, status: statusDoFluxo } = useLiveStream({
    enabled: !demoLigada,
    initialEvents: recurso.data?.eventosDeExemplo ?? SEM_EVENTOS,
    maxEvents: 40,
    onEvent: (ev) => {
      if (ev.type !== 'ping') atualizarEmBreve();
    },
    onResync: atualizarEmBreve,
  });

  const decidir = useCallback(
    async (id: string, aprovar: boolean) => {
      setDecidindo(id);
      setErroDeAcao(null);
      try {
        if (!recurso.demo) await responderPendente(id, aprovar);
        setData((prev) =>
          prev ? { ...prev, dados: { ...prev.dados, pendentes: prev.dados.pendentes.filter((p) => p.id !== id) } } : prev,
        );
        if (!recurso.demo) refresh();
      } catch (err) {
        setErroDeAcao(`Não foi possível ${aprovar ? 'aprovar' : 'recusar'}: ${mensagemDeErro(err)}`);
      } finally {
        setDecidindo(null);
      }
    },
    [recurso.demo, setData, refresh],
  );

  return {
    dados: recurso.data?.dados ?? null,
    eventos: events,
    statusDoFluxo,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    reload: recurso.reload,
    decidindo,
    erroDeAcao,
    aprovar: (id: string) => decidir(id, true),
    recusar: (id: string) => decidir(id, false),
  };
}
