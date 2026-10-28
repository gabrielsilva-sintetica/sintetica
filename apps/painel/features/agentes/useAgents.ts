'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { type ResultadoDeAgentes, aplicarEventoNosAgentes, buscarAgentes } from './api';
import { emDemonstracao } from '../../lib/demo';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';

async function carregarDemo(): Promise<ResultadoDeAgentes> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoAgentes } = await import('./demonstracao');
  return carregarDemoAgentes();
}

export function useAgents() {
  const recurso = useResource<ResultadoDeAgentes>({ load: buscarAgentes, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { setData, refresh } = recurso;
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const estadoRef = useRef(recurso.data);
  estadoRef.current = recurso.data;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const atualizarEmBreve = useCallback(() => {
    if (timerRef.current) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      refresh();
    }, 400);
  }, [refresh]);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  useLiveStream({
    enabled: !demoLigada,
    onEvent: (event) => {
      const atual = estadoRef.current;
      if (!atual) return;
      const efeito = aplicarEventoNosAgentes(atual, event);
      if (efeito.refazer) atualizarEmBreve();
      if (efeito.estado !== atual) {
        setData((prev) => (prev ? aplicarEventoNosAgentes(prev, event).estado : prev));
      }
    },
    onResync: atualizarEmBreve,
  });

  const agents = recurso.data?.agents ?? SEM_AGENTES;
  const accounts = recurso.data?.accounts ?? SEM_CONTAS;

  const selectedAgent = useMemo(
    () => agents.find((a) => a.id === selectedAgentId || a.slug === selectedAgentId) ?? null,
    [agents, selectedAgentId],
  );

  return {
    agents,
    accounts,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    selectedAgentId,
    setSelectedAgentId,
    selectedAgent,
    reload: recurso.reload,
  };
}

const SEM_AGENTES: ResultadoDeAgentes['agents'] = [];
const SEM_CONTAS: ResultadoDeAgentes['accounts'] = [];
