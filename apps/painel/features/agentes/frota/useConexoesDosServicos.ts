'use client';

// O estado real de cada serviço da sede (GET connections, o mesmo de /conexoes): a estação do serviço só manda nave quando
// existe a conexão e ela respondeu; o ciclo da nave acompanha a latência da última verificação e a doca fica vermelha
// quando a conexão está caída ou degradada. Sem a conexão (erro ou ainda carregando), a estação fica de porta fechada, sem nave.
import { useEffect, useState } from 'react';
import { buscarConexoesEmCache } from '../../conexoes/cache-de-conexoes';

export interface EstadoDoServico {
  status: 'ok' | 'degraded' | 'down' | 'unknown';
  latenciaMs: number | null;
  verificadoEm: string | null;
}

const REVISAO_MS = 60_000;

export function useConexoesDosServicos(ligada = true): Map<string, EstadoDoServico> | undefined {
  const [estados, setEstados] = useState<Map<string, EstadoDoServico>>();

  useEffect(() => {
    if (!ligada) return;
    let vivo = true;
    let corrente: AbortController | null = null;
    const buscar = () => {
      corrente?.abort();
      const c = new AbortController();
      corrente = c;
      buscarConexoesEmCache(c.signal)
        .then((conexoes) => {
          if (!vivo) return;
          const m = new Map<string, EstadoDoServico>();
          for (const cx of conexoes) m.set(cx.slug, { status: cx.status, latenciaMs: cx.last_check_result?.latency_ms ?? null, verificadoEm: cx.last_check_at ?? null });
          setEstados(m);
        })
        .catch(() => {});
    };
    buscar();
    const t = window.setInterval(buscar, REVISAO_MS);
    return () => {
      vivo = false;
      window.clearInterval(t);
      corrente?.abort();
    };
  }, [ligada]);

  return estados;
}

/** Segundos de um ciclo completo da nave do serviço: 7 s mais a latência da última verificação (a resposta lenta é nave lenta); sem latência, 12 s. */
export const duracaoDoCicloDoServico = (e: EstadoDoServico | undefined): number =>
  e?.latenciaMs != null ? Math.min(30, 7 + e.latenciaMs / 60) : 12;
