'use client';

// Resumo da Central de Comando: GET central?days=N da painel-api, calculado no banco (`painel.central_resumo`, migration
// 20261030320000) a partir da frota, dos comandos, do uso do Vega, das rotinas, das contas e das tarefas recorrentes
// (pulsos) que o código e os Grok Machines mantêm vivas. Sem dado, o campo vem nulo ou vazio: a tela diz isso, nunca inventa.
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest, mensagemDeErro } from '../../lib/http';
import { ehCamada, type Camada } from '../../lib/camadas';
import { ehLinha, escolher, linhas, numero, texto, textoOu, type Linha } from '../../lib/valores';

export interface CentralCamada {
  camada: Camada;
  total: number;
  online: number;
  trabalhando: number;
  offline: number;
  erro: number;
  ultimoSinal: string | null;
}

export interface CentralDiretor {
  slug: string;
  nome: string;
  status: string;
  ultimoSinal: string | null;
  pedidos: number;
  concluidos: number;
  falhos: number;
  pendentes: number;
  p50Min: number | null;
  p90Min: number | null;
  entregaP50Min: number | null;
}

export interface CentralFila {
  naFila: number;
  aguardandoAval: number;
  maisAntigoMin: number | null;
  porEstado: { estado: string; quantidade: number }[];
}

export interface CentralDiaDoVega {
  dia: string;
  custoUsd: number;
  chamadas: number;
  cachePct: number;
  frias: number;
  custoFriasUsd: number;
}

export interface CentralVega {
  hoje: { custoUsd: number; chamadas: number; tokensEntrada: number; tokensCache: number; cachePct: number; frias: number };
  dias: CentralDiaDoVega[];
  modelos: { modelo: string; chamadas: number; custoUsd: number }[];
}

export interface CentralRotina {
  slug: string;
  titulo: string;
  cadencia: string;
  ativa: boolean;
  proxima: string | null;
  ultima: string | null;
  estado: 'running' | 'ok' | 'error' | null;
  erro: string | null;
  custoUltimaUsd: number | null;
}

export interface CentralConta {
  provedor: string;
  rotulo: string;
  plano: string | null;
  estado: 'active' | 'limit_reached' | 'disabled';
  voltaEm: string | null;
}

export type ExecutorDoPulso = 'codigo' | 'grok_machine' | 'vega';

export interface CentralPulso {
  slug: string;
  titulo: string;
  descricao: string;
  executor: ExecutorDoPulso;
  intervaloMin: number;
  ultimaEm: string | null;
  ok: boolean | null;
  erro: string | null;
  resumo: string | null;
  execucoes: number;
}

export interface CentralSaude {
  /** achados de gravidade alerta e aviso da varredura de saúde (`saude_varredura`), um texto por achado */
  achados: string[];
  /** achados só informativos (não entram nos sinais de atenção) */
  informativos: number;
}

export interface CentralResumo {
  geradoEm: string | null;
  janelaDias: number;
  camadas: CentralCamada[];
  diretores: CentralDiretor[];
  fila: CentralFila;
  vega: CentralVega;
  rotinas: CentralRotina[];
  contas: CentralConta[];
  pulsos: CentralPulso[];
  /** série das últimas 24 h, uma média por hora, por métrica */
  series: Record<string, number[]>;
  saude: CentralSaude | null;
}

const n = (v: unknown): number => numero(v) ?? 0;

/** `saude_varredura()` devolve `{gerado_em, resumo, achados: [{check, gravidade, alvo, detalhe, conserto}]}`. */
function mapearSaude(v: unknown): CentralSaude | null {
  if (!ehLinha(v) || !Array.isArray(v.achados)) return null;
  const todos = linhas(v.achados);
  const graves = todos.filter((a) => a.gravidade === 'alerta' || a.gravidade === 'aviso');
  return {
    achados: graves.map((a) => texto(a.detalhe) ?? texto(a.check) ?? '').filter(Boolean),
    informativos: todos.length - graves.length,
  };
}

export function mapearCentral(bruto: unknown): CentralResumo {
  const d: Linha = ehLinha(bruto) ? bruto : {};
  const vega: Linha = ehLinha(d.vega) ? d.vega : {};
  const hoje: Linha = ehLinha(vega.hoje) ? vega.hoje : {};
  const fila: Linha = ehLinha(d.fila) ? d.fila : {};
  const series: Record<string, number[]> = {};
  if (ehLinha(d.series)) {
    for (const [metrica, pontos] of Object.entries(d.series)) {
      series[metrica] = linhas(pontos).map((p) => n(p.valor));
    }
  }
  return {
    geradoEm: texto(d.gerado_em),
    janelaDias: n(d.janela_dias) || 7,
    camadas: linhas(d.camadas)
      .filter((c) => ehCamada(c.camada))
      .map((c) => ({
        camada: c.camada as Camada,
        total: n(c.total),
        online: n(c.online),
        trabalhando: n(c.trabalhando),
        offline: n(c.offline),
        erro: n(c.erro),
        ultimoSinal: texto(c.ultimo_sinal),
      })),
    diretores: linhas(d.diretores).map((x) => ({
      slug: textoOu(x.slug, ''),
      nome: textoOu(x.nome, textoOu(x.slug, '')),
      status: textoOu(x.status, 'offline'),
      ultimoSinal: texto(x.ultimo_sinal),
      pedidos: n(x.pedidos),
      concluidos: n(x.concluidos),
      falhos: n(x.falhos),
      pendentes: n(x.pendentes),
      p50Min: numero(x.p50_min),
      p90Min: numero(x.p90_min),
      entregaP50Min: numero(x.entrega_p50_min),
    })),
    fila: {
      naFila: n(fila.na_fila),
      aguardandoAval: n(fila.aguardando_aval),
      maisAntigoMin: numero(fila.mais_antigo_min),
      porEstado: ehLinha(fila.por_estado) ? Object.entries(fila.por_estado).map(([estado, q]) => ({ estado, quantidade: n(q) })) : [],
    },
    vega: {
      hoje: {
        custoUsd: n(hoje.custo_usd),
        chamadas: n(hoje.chamadas),
        tokensEntrada: n(hoje.tokens_entrada),
        tokensCache: n(hoje.tokens_cache),
        cachePct: n(hoje.cache_pct),
        frias: n(hoje.frias),
      },
      dias: linhas(vega.dias).map((x) => ({
        dia: textoOu(x.dia, ''),
        custoUsd: n(x.custo_usd),
        chamadas: n(x.chamadas),
        cachePct: n(x.cache_pct),
        frias: n(x.frias),
        custoFriasUsd: n(x.custo_frias_usd),
      })),
      modelos: linhas(vega.modelos).map((x) => ({ modelo: textoOu(x.modelo, '?'), chamadas: n(x.chamadas), custoUsd: n(x.custo_usd) })),
    },
    rotinas: linhas(d.rotinas).map((r) => ({
      slug: textoOu(r.slug, ''),
      titulo: textoOu(r.titulo, textoOu(r.slug, '')),
      cadencia: textoOu(r.cadencia, ''),
      ativa: r.ativa !== false,
      proxima: texto(r.proxima),
      ultima: texto(r.ultima),
      estado: r.estado === 'running' || r.estado === 'ok' || r.estado === 'error' ? r.estado : null,
      erro: texto(r.erro),
      custoUltimaUsd: numero(r.custo_ultima_usd),
    })),
    contas: linhas(d.contas).map((c) => ({
      provedor: textoOu(c.provedor, ''),
      rotulo: textoOu(c.rotulo, ''),
      plano: texto(c.plano),
      estado: escolher(c.estado, ['active', 'limit_reached', 'disabled'] as const, 'active'),
      voltaEm: texto(c.volta_em),
    })),
    pulsos: linhas(d.pulsos).map((p) => ({
      slug: textoOu(p.slug, ''),
      titulo: textoOu(p.titulo, textoOu(p.slug, '')),
      descricao: textoOu(p.descricao, ''),
      executor: escolher(p.executor, ['codigo', 'grok_machine', 'vega'] as const, 'codigo'),
      intervaloMin: n(p.intervalo_min) || 15,
      ultimaEm: texto(p.ultima_em),
      ok: typeof p.ok === 'boolean' ? p.ok : null,
      erro: texto(p.erro),
      resumo: texto(p.resumo),
      execucoes: n(p.execucoes),
    })),
    series,
    saude: mapearSaude(d.saude),
  };
}

export function buscarCentral(dias: number, signal?: AbortSignal): Promise<CentralResumo> {
  return apiRequest<unknown>(`central?days=${dias}`, { signal }).then(mapearCentral);
}

const ATUALIZA_A_CADA_MS = 60_000;

/** O resumo da Central: busca ao abrir, a cada minuto e ao voltar o foco para a aba. `semRota` = API antiga, ainda sem a rota. */
export function useCentral(ligada = true, dias = 7) {
  const [dados, setDados] = useState<CentralResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(ligada);
  const [latenciaMs, setLatenciaMs] = useState<number | null>(null);
  const emCurso = useRef<AbortController | null>(null);

  const atualizar = useCallback(() => {
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    const inicio = performance.now();
    buscarCentral(dias, c.signal)
      .then((r) => {
        setLatenciaMs(performance.now() - inicio);
        setDados(r);
        setErro(null);
      })
      .catch((e) => {
        if (!c.signal.aborted) setErro(mensagemDeErro(e));
      })
      .finally(() => {
        if (!c.signal.aborted) setCarregando(false);
      });
  }, [dias]);

  useEffect(() => {
    if (!ligada) {
      setCarregando(false);
      return;
    }
    atualizar();
    const t = setInterval(atualizar, ATUALIZA_A_CADA_MS);
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') atualizar();
    };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', aoVoltar);
      emCurso.current?.abort();
    };
  }, [ligada, atualizar]);

  return { central: dados, carregando, erro, atualizar, latenciaMs };
}

// ---------------------------------------------------------------- formatação (fica aqui para a tela e os testes usarem a mesma)
export function minutos(v: number | null | undefined): string {
  if (v === null || v === undefined) return 'sem amostra';
  if (v < 1) return '<1 min';
  if (v < 90) return `${Math.round(v)} min`;
  if (v < 60 * 48) return `${(v / 60).toFixed(1).replace('.', ',')} h`;
  return `${(v / 1440).toFixed(1).replace('.', ',')} d`;
}

/** "há 5 min", "há 3 h", "há 2 d". `agora` vem do `useAgora` (null no servidor: a hidratação não quebra). */
export function ha(iso: string | null, agora: number | null): string {
  if (!iso) return 'nunca';
  if (agora === null) return '…';
  const m = Math.max(0, (agora - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'agora';
  return `há ${minutos(m)}`;
}

/** "em 5 min", "em 3 h": para o que ainda vai acontecer (próxima rotina, volta da conta). Já passou = "agora". */
export function em(iso: string | null, agora: number | null): string {
  if (!iso) return 'sem data';
  if (agora === null) return '…';
  const m = (new Date(iso).getTime() - agora) / 60000;
  if (m < 1) return 'agora';
  return `em ${minutos(m)}`;
}

export function idadeEmMin(iso: string | null, agora: number | null): number | null {
  if (!iso || agora === null) return null;
  return Math.max(0, (agora - new Date(iso).getTime()) / 60000);
}

export type SituacaoDoPulso = 'em_dia' | 'atrasada' | 'erro' | 'nunca';

/** Em dia = rodou dentro de duas vezes o intervalo combinado. */
export function situacaoDoPulso(p: CentralPulso, agora: number | null): SituacaoDoPulso {
  if (!p.ultimaEm) return 'nunca';
  if (p.ok === false) return 'erro';
  const idade = idadeEmMin(p.ultimaEm, agora);
  if (idade === null) return 'em_dia';
  return idade <= p.intervaloMin * 2 ? 'em_dia' : 'atrasada';
}

export function usd(v: number): string {
  return `US$ ${v.toFixed(2).replace('.', ',')}`;
}
