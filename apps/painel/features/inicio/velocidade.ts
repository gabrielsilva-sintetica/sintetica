'use client';

// Velocidade da operação (página inicial): GET metrics/speed?days=N da painel-api, calculada no banco a partir dos tempos
// de tarefas, execuções, packets e demandas (o Grok registra e lê os mesmos tempos). Contrato em
// docs/integracoes/painel-api.md (seção metrics/speed). Sem amostra, o valor vem nulo: a tela diz "sem amostra", nunca inventa.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, apiRequest, mensagemDeErro } from '../../lib/http';

export interface Velocidade {
  janelaDias: number;
  geradaEm: string | null;
  tarefas: {
    entregues: number;
    /** importadas já prontas (sem início, criadas = concluídas): fora da entrega e do lead time */
    importadas: number;
    emAndamento: number;
    leadP50: number | null;
    leadP90: number | null;
    cicloP50: number | null;
    porDia: { dia: string; entregues: number; leadP50: number | null }[];
  };
  execucoes: {
    terminadas: number;
    ativasAgora: number;
    /** abertas há mais de 12 h sem sinal: esquecidas, não ativas */
    esquecidas: number;
    duracaoP50: number | null;
    duracaoP90: number | null;
    porFerramenta: { ferramenta: string; terminadas: number; duracaoP50: number | null }[];
  };
  packets: { concluidos: number; despachoAteClaimP50: number | null; claimAteFimP50: number | null };
  demandas: { entregues: number; leadP50: number | null };
  porProjeto: { slug: string; nome: string; entregues: number; leadP50: number | null; execucoesAtivas: number }[];
}

type Linha = Record<string, unknown>;
const obj = (v: unknown): Linha => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Linha) : {});
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const minutos = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const lista = (v: unknown): Linha[] => (Array.isArray(v) ? v.map(obj) : []);
const texto = (v: unknown): string => (typeof v === 'string' ? v : '');

export function mapearVelocidade(r: unknown): Velocidade {
  const d = obj(r);
  const t = obj(d.tasks);
  const e = obj(d.runs);
  const p = obj(d.packets);
  const m = obj(d.demands);
  return {
    janelaDias: num(d.window_days) || 7,
    geradaEm: texto(d.generated_at) || null,
    tarefas: {
      entregues: num(t.delivered),
      importadas: num(t.imported),
      emAndamento: num(t.in_progress),
      leadP50: minutos(t.lead_time_p50_min),
      leadP90: minutos(t.lead_time_p90_min),
      cicloP50: minutos(t.cycle_time_p50_min),
      porDia: lista(t.per_day).map((x) => ({ dia: texto(x.day), entregues: num(x.delivered), leadP50: minutos(x.lead_time_p50_min) })),
    },
    execucoes: {
      terminadas: num(e.finished),
      ativasAgora: num(e.active_now),
      esquecidas: num(e.stale_open),
      duracaoP50: minutos(e.duration_p50_min),
      duracaoP90: minutos(e.duration_p90_min),
      porFerramenta: lista(e.per_tool).map((x) => ({ ferramenta: texto(x.tool), terminadas: num(x.finished), duracaoP50: minutos(x.duration_p50_min) })),
    },
    packets: {
      concluidos: num(p.completed),
      despachoAteClaimP50: minutos(p.dispatch_to_claim_p50_min),
      claimAteFimP50: minutos(p.claim_to_done_p50_min),
    },
    demandas: { entregues: num(m.delivered), leadP50: minutos(m.lead_time_p50_min) },
    porProjeto: lista(d.per_project).map((x) => ({
      slug: texto(x.slug),
      nome: texto(x.name) || texto(x.slug),
      entregues: num(x.delivered),
      leadP50: minutos(x.lead_time_p50_min),
      execucoesAtivas: num(x.active_runs),
    })),
  };
}

/** "12 min", "3,4 h", "2,1 dias"; nulo vira "sem amostra". */
export function duracao(min: number | null): string {
  if (min === null) return 'sem amostra';
  if (min < 1) return '< 1 min';
  if (min < 60) return `${Math.round(min)} min`;
  if (min < 48 * 60) return `${(min / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`;
  return `${(min / 1440).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} dias`;
}

export async function buscarVelocidade(dias: number, signal?: AbortSignal): Promise<Velocidade> {
  return mapearVelocidade(await apiRequest<unknown>(`metrics/speed?days=${dias}`, { signal }));
}

const A_CADA_MS = 60_000;

/** A velocidade ao vivo: busca de novo a cada minuto e quando a janela volta ao foco. `ligada = false` na demonstração. */
export function useVelocidade(
  dias = 7,
  ligada = true,
): { velocidade: Velocidade | null; carregando: boolean; erro: string | null; semRota: boolean } {
  const [velocidade, setVelocidade] = useState<Velocidade | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [semRota, setSemRota] = useState(false);
  const [carregando, setCarregando] = useState(ligada);
  const emCurso = useRef<AbortController | null>(null);

  const buscar = useCallback(() => {
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    buscarVelocidade(dias, c.signal)
      .then((v) => {
        setVelocidade(v);
        setErro(null);
        setSemRota(false);
      })
      .catch((e) => {
        if (c.signal.aborted) return;
        setErro(mensagemDeErro(e));
        setSemRota(e instanceof ApiError && e.status === 404);
      })
      .finally(() => {
        if (!c.signal.aborted) setCarregando(false);
      });
  }, [dias]);

  useEffect(() => {
    if (!ligada) return;
    buscar();
    const t = setInterval(buscar, A_CADA_MS);
    const aoFocar = () => buscar();
    window.addEventListener('focus', aoFocar);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', aoFocar);
      emCurso.current?.abort();
    };
  }, [buscar, ligada]);

  return { velocidade, carregando, erro, semRota };
}
