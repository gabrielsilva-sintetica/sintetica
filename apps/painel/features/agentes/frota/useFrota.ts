'use client';

// A frota do Grok ao vivo: busca GET fleet e busca de novo quando um agente muda, chega mensagem da frota ou o fluxo
// volta de uma queda (canal ao vivo `agent`, `agent_message`, `run`), com reserva de 20 s.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLiveStream } from '../../../lib/use-live-stream';
import { mensagemDeErro } from '../../../lib/http';
import { buscarFrota, type Frota } from './frota-api';

const RESERVA_MS = 20_000;

/** `ligada = false` (demonstração): não chama a API nem abre o canal ao vivo. */
export function useFrota(ligada = true): { frota: Frota | null; carregando: boolean; erro: string | null; recarregar: () => void } {
  const [frota, setFrota] = useState<Frota | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const emCurso = useRef<AbortController | null>(null);

  const recarregar = useCallback(() => {
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    buscarFrota(c.signal)
      .then((f) => {
        setFrota(f);
        setErro(null);
      })
      .catch((e) => {
        if (!c.signal.aborted) setErro(mensagemDeErro(e));
      })
      .finally(() => {
        if (!c.signal.aborted) setCarregando(false);
      });
  }, []);

  useEffect(() => {
    if (!ligada) {
      setCarregando(false);
      return;
    }
    recarregar();
    const t = window.setInterval(recarregar, RESERVA_MS);
    return () => {
      window.clearInterval(t);
      emCurso.current?.abort();
    };
  }, [recarregar, ligada]);

  useLiveStream({
    enabled: ligada,
    maxEvents: 1,
    onEvent: (e) => {
      if (e.type === 'agent' || e.type === 'agent_message' || e.type === 'run') recarregar();
    },
    onResync: recarregar,
  });

  return { frota, carregando, erro, recarregar };
}
