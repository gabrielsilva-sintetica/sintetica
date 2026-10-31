'use client';

// A teia do Spider ao vivo: busca a cada 30 s e quando a frota muda (canal `agent`, `run`). O estado de tela:
// `alerta` / `tecendo` vêm do banco; `consertando` aparece por 8 s quando a contagem de nós presos cai entre duas
// leituras (a varredura soltou um agente preso, o Spider consertou); `dormindo` quando a aba fica 5 min sem toque.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLiveStream } from '../../lib/use-live-stream';
import { tocarSom } from '../../lib/sons';
import { buscarTeia, type EstadoDoSpider, type Teia } from './spider-api';

const RESERVA_MS = 30_000;
const CONSERTO_MS = 8_000;
const SONO_MS = 5 * 60_000;

export function useSpiderTeia(ligada = true): { teia: Teia | null; estado: EstadoDoSpider; consertos: number } {
  const [teia, setTeia] = useState<Teia | null>(null);
  const [consertando, setConsertando] = useState(false);
  const [consertos, setConsertos] = useState(0);
  const [dormindo, setDormindo] = useState(false);
  const anterior = useRef<number | null>(null);
  const emCurso = useRef<AbortController | null>(null);
  const fim = useRef<number | null>(null);

  const ultimaBusca = useRef(0);
  const recarregar = useCallback(() => {
    // o canal ao vivo pode disparar em rajada ao reconectar: no máximo uma busca a cada 3 s
    const agora = Date.now();
    if (agora - ultimaBusca.current < 3_000) return;
    ultimaBusca.current = agora;
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    buscarTeia(24, c.signal)
      .then((t) => {
        if (c.signal.aborted) return;
        if (anterior.current !== null && t.presos < anterior.current) {
          setConsertando(true);
          setConsertos((n) => n + (anterior.current! - t.presos));
          if (fim.current) window.clearTimeout(fim.current);
          fim.current = window.setTimeout(() => setConsertando(false), CONSERTO_MS);
        }
        anterior.current = t.presos;
        setTeia(t);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!ligada) return;
    recarregar();
    const t = window.setInterval(recarregar, RESERVA_MS);
    return () => {
      window.clearInterval(t);
      emCurso.current?.abort();
      if (fim.current) window.clearTimeout(fim.current);
    };
  }, [recarregar, ligada]);

  useEffect(() => {
    if (!ligada) return;
    let sono = window.setTimeout(() => setDormindo(true), SONO_MS);
    const acordar = () => {
      setDormindo(false);
      window.clearTimeout(sono);
      sono = window.setTimeout(() => setDormindo(true), SONO_MS);
    };
    window.addEventListener('pointerdown', acordar);
    window.addEventListener('keydown', acordar);
    return () => {
      window.clearTimeout(sono);
      window.removeEventListener('pointerdown', acordar);
      window.removeEventListener('keydown', acordar);
    };
  }, [ligada]);

  useLiveStream({
    enabled: ligada,
    maxEvents: 1,
    onEvent: (e) => {
      if (e.type === 'agent' || e.type === 'run') recarregar();
    },
    onResync: recarregar,
  });

  const estadoDeTela: EstadoDoSpider = consertando ? 'consertando' : teia?.estado === 'alerta' || (teia?.presos ?? 0) > 0 ? 'alerta' : dormindo ? 'dormindo' : 'tecendo';
  const estado = estadoDeTela;
  // a voz do Spider em cada virada de estado (não toca na primeira leitura)
  const ultimo = useRef<EstadoDoSpider | null>(null);
  useEffect(() => {
    if (!teia) return;
    const antes = ultimo.current;
    ultimo.current = estado;
    if (antes === null || antes === estado) return;
    if (estado === 'alerta') tocarSom('spiderAlerta');
    else if (estado === 'consertando') tocarSom('spiderConserta');
    else if (antes === 'consertando' || antes === 'alerta') tocarSom('spiderTece');
  }, [estado, teia]);

  return { teia, estado, consertos };
}
