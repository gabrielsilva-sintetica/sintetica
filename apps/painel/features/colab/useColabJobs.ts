'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type ResultadoDeColab, buscarColab, buscarDetalheDoJob } from './api';
import type { ColabArtifact, ColabJob } from './types';
import { emDemonstracao } from '../../lib/demo';
import { isAbort, mensagemDeErro } from '../../lib/http';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';
import { ehLinha, texto } from '../../lib/valores';

async function carregarDemo(): Promise<ResultadoDeColab> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoColab } = await import('./demonstracao');
  return carregarDemoColab();
}

const SEM_JOBS: ColabJob[] = [];

export function useColabJobs() {
  const recurso = useResource<ResultadoDeColab>({ load: buscarColab, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { refresh } = recurso;

  // Job que chega do fluxo (evento colab_job) ou queda do fluxo: refaz a busca sem piscar a tela.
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
    onEvent: (ev) => {
      if (ev.type === 'event' && ehLinha(ev.data) && texto(ev.data.type) === 'colab_job') atualizarEmBreve();
    },
    onResync: atualizarEmBreve,
  });

  // Detalhe (artefatos) do job aberto
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [detalhe, setDetalhe] = useState<{ id: string; artifacts: ColabArtifact[] } | null>(null);
  const [detalheErro, setDetalheErro] = useState<string | null>(null);
  const [detalheCarregando, setDetalheCarregando] = useState(false);
  const emDemo = recurso.demo;

  useEffect(() => {
    setDetalhe(null);
    setDetalheErro(null);
    if (!selectedJobId || emDemo) return;
    const controle = new AbortController();
    setDetalheCarregando(true);
    buscarDetalheDoJob(selectedJobId, controle.signal)
      .then((d) => {
        setDetalhe({ id: selectedJobId, artifacts: d.artifacts });
        setDetalheCarregando(false);
      })
      .catch((err) => {
        if (isAbort(err)) return;
        setDetalheErro(mensagemDeErro(err));
        setDetalheCarregando(false);
      });
    return () => controle.abort();
  }, [selectedJobId, emDemo]);

  const jobs = recurso.data?.jobs ?? SEM_JOBS;
  const selectedJob = useMemo(() => {
    const base = jobs.find((j) => j.id === selectedJobId) ?? null;
    if (!base) return null;
    return detalhe && detalhe.id === base.id ? { ...base, artifacts: detalhe.artifacts } : base;
  }, [jobs, selectedJobId, detalhe]);

  return {
    jobs,
    summary: recurso.data?.summary ?? null,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    reload: recurso.reload,
    selectedJob,
    selectJob: setSelectedJobId,
    detalheCarregando,
    detalheErro,
  };
}
