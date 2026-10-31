'use client';

// A página /spider ao vivo: a teia (30 s e eventos), os casos (30 s) e o dossiê de logs (60 s). Cada fonte falha sozinha:
// sem a rota de logs (404) a seção diz que o dado ainda não chegou, sem derrubar a página.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, mensagemDeErro } from '../../lib/http';
import { useSpiderTeia } from '../../components/spider/useSpiderTeia';
import { buscarCasos, buscarLogs, type CasoDoSpider, type LogsDoSpider } from './api';

function usarFonte<T>(buscar: (sinal: AbortSignal) => Promise<T>, intervaloMs: number, ligada: boolean) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [indisponivel, setIndisponivel] = useState(false);
  const emCurso = useRef<AbortController | null>(null);
  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;

  const recarregar = useCallback(() => {
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    buscarRef.current(c.signal)
      .then((d) => {
        if (c.signal.aborted) return;
        setDados(d);
        setErro(null);
        setIndisponivel(false);
      })
      .catch((e) => {
        if (c.signal.aborted) return;
        if (e instanceof ApiError && (e.status === 404 || e.status === 503)) setIndisponivel(true);
        else setErro(mensagemDeErro(e));
      });
  }, []);

  useEffect(() => {
    if (!ligada) return;
    recarregar();
    const t = window.setInterval(recarregar, intervaloMs);
    return () => {
      window.clearInterval(t);
      emCurso.current?.abort();
    };
  }, [recarregar, intervaloMs, ligada]);

  return { dados, erro, indisponivel, recarregar };
}

export function useSpider(ligada = true) {
  const { teia, estado, consertos } = useSpiderTeia(ligada);
  const casos = usarFonte<CasoDoSpider[]>((s) => buscarCasos(s), 30_000, ligada);
  const logs = usarFonte<LogsDoSpider>((s) => buscarLogs(6, s), 60_000, ligada);
  return { teia, estado, consertos, casos, logs };
}
