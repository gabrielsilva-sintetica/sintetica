'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type PacketCriado,
  type ResultadoDeContinuidade,
  buscarContinuidade,
  buscarDetalheDoc,
  criarRascunhoDePacket,
} from './api';
import type { ContinuityDoc, TaskPacketPayload } from './types';
import { emDemonstracao } from '../../lib/demo';
import { isAbort, mensagemDeErro } from '../../lib/http';
import { useLiveStream } from '../../lib/use-live-stream';
import { useResource } from '../../lib/use-resource';
import { useEmDemonstracao } from '../../lib/use-demo';
import { ehLinha, texto } from '../../lib/valores';

async function carregarDemo(): Promise<ResultadoDeContinuidade> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoContinuidade } = await import('./demonstracao');
  return carregarDemoContinuidade();
}

interface Detalhe {
  content_md?: string;
  project_id?: string;
}

const SEM_DOCS: ContinuityDoc[] = [];
const SEM_PROJETOS: ResultadoDeContinuidade['projetos'] = [];

export function useContinuity() {
  const recurso = useResource<ResultadoDeContinuidade>({ load: buscarContinuidade, demo: carregarDemo });
  const demoLigada = useEmDemonstracao();
  const { refresh } = recurso;
  const emDemo = recurso.demo;

  // Documento salvo por um agente (evento continuity_saved) ou fluxo que caiu: refaz a busca.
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
      if (ev.type === 'event' && ehLinha(ev.data) && texto(ev.data.type) === 'continuity_saved') atualizarEmBreve();
    },
    onResync: atualizarEmBreve,
  });

  // Detalhes (texto completo) sob demanda
  const [detalhes, setDetalhes] = useState<Record<string, Detalhe>>({});
  const [detalheErro, setDetalheErro] = useState<string | null>(null);
  const pedidos = useRef(new Set<string>());

  const pedirDetalhe = useCallback(
    (id: string | undefined) => {
      if (!id || emDemo || pedidos.current.has(id)) return;
      pedidos.current.add(id);
      buscarDetalheDoc(id)
        .then((d) => setDetalhes((prev) => ({ ...prev, [id]: d })))
        .catch((err) => {
          pedidos.current.delete(id);
          if (!isAbort(err)) setDetalheErro(mensagemDeErro(err));
        });
    },
    [emDemo],
  );

  const docsBase = recurso.data?.docs ?? SEM_DOCS;
  const projetos = recurso.data?.projetos ?? SEM_PROJETOS;

  /** Documento com o texto completo (e o texto da versão anterior) quando já foi buscado. */
  const enriquecer = useCallback(
    (doc: ContinuityDoc | undefined): ContinuityDoc | undefined => {
      if (!doc) return doc;
      const d = detalhes[doc.id];
      const anterior = doc.previous_id ? detalhes[doc.previous_id] : undefined;
      const slug = doc.project_slug ?? projetos.find((p) => p.id === d?.project_id)?.slug;
      if (!d && !anterior) return doc;
      return {
        ...doc,
        content_md: d ? (d.content_md ?? '') : doc.content_md,
        previous_version_md: anterior?.content_md ?? doc.previous_version_md,
        project_id: doc.project_id ?? d?.project_id,
        project_slug: slug,
      };
    },
    [detalhes, projetos],
  );

  // Rascunho de packet (POST packets)
  const [criando, setCriando] = useState(false);
  const [rascunhoCriado, setRascunhoCriado] = useState<PacketCriado | null>(null);
  const [rascunhoErro, setRascunhoErro] = useState<string | null>(null);

  const limparRascunho = useCallback(() => {
    setRascunhoCriado(null);
    setRascunhoErro(null);
  }, []);

  const criarRascunho = useCallback(
    async (montar: (seq: number) => TaskPacketPayload) => {
      setCriando(true);
      setRascunhoErro(null);
      setRascunhoCriado(null);
      try {
        if (emDemo) {
          const p = montar(1);
          setRascunhoCriado({ code: p.code, status: 'draft (demonstração: nada foi enviado)' });
          return;
        }
        setRascunhoCriado(await criarRascunhoDePacket(montar));
      } catch (err) {
        setRascunhoErro(mensagemDeErro(err));
      } finally {
        setCriando(false);
      }
    },
    [emDemo],
  );

  return useMemo(
    () => ({
      docs: docsBase,
      projetos,
      loading: recurso.loading,
      error: recurso.error,
      demo: recurso.demo,
      reload: recurso.reload,
      pedirDetalhe,
      detalheErro,
      enriquecer,
      criando,
      rascunhoCriado,
      rascunhoErro,
      criarRascunho,
      limparRascunho,
    }),
    [docsBase, projetos, recurso.loading, recurso.error, recurso.demo, recurso.reload, pedirDetalhe, detalheErro, enriquecer, criando, rascunhoCriado, rascunhoErro, criarRascunho, limparRascunho],
  );
}
