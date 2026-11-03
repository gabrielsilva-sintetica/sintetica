'use client';

// Máquinas (VMs) e Workers da frota, como o banco calcula: GET compute?kind=vms|workers (painel.list_compute). Contrato
// em docs/integracoes/painel-vms-e-workers.md. Campo que não vem é campo sem dado: a tela não inventa. Atualiza com o
// canal ao vivo (agente, mensagem, execução) e a cada 20 s.
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest, mensagemDeErro } from '../../lib/http';
import { useLiveStream } from '../../lib/use-live-stream';
import { type Camada, camadaDe } from '../../lib/camadas';

type Linha = Record<string, unknown>;
const obj = (v: unknown): Linha => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Linha) : {});
const txt = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const lista = (v: unknown): Linha[] => (Array.isArray(v) ? v.map(obj) : []);
const STATUS = ['online', 'idle', 'busy', 'offline', 'error'] as const;
export type EstadoDoCorpo = (typeof STATUS)[number];

export interface Referencia {
  slug: string;
  nome: string;
  papel: string | null;
}

function ref(v: unknown): Referencia | null {
  const r = obj(v);
  const slug = txt(r.slug);
  return slug ? { slug, nome: txt(r.name) ?? slug, papel: txt(r.role) } : null;
}

function estado(v: unknown): EstadoDoCorpo {
  return (STATUS as readonly string[]).includes(String(v)) ? (v as EstadoDoCorpo) : 'offline';
}

/** Por onde a máquina foi acionada (o banco diz): Grok, API, navegador, CLI, Origin do Cursor ou Colab. */
export type Via = 'grok' | 'api' | 'navegador' | 'cli' | 'origin' | 'colab' | 'vps';

export interface Maquina {
  slug: string;
  nome: string;
  tipo: string;
  /** fabrica (Cursor Cloud, Colab, VM) ou gerente (terminal da CLI) */
  camada: Camada;
  provedor: string | null;
  via: Via | null;
  status: EstadoDoCorpo;
  vistoEm: string | null;
  aposentadaEm: string | null;
  ref: string | null;
  link: string | null;
  host: string | null;
  maquina: string | null;
  gpu: string | null;
  repo: string | null;
  branch: string | null;
  conta: string | null;
  pai: Referencia | null;
  projeto: Referencia | null;
  ultimaExecucao: { estado: string | null; resumo: string | null; branch: string | null; inicio: string | null; fim: string | null; duracaoMin: number | null } | null;
}

export interface SessaoDoColab {
  nome: string;
  runtime: string | null;
  gpu: string | null;
  estado: string | null;
  cu: number | null;
  inicio: string | null;
  fim: string | null;
  duracaoMin: number | null;
  log: string | null;
  projeto: Referencia | null;
}

export interface Worker {
  slug: string;
  nome: string;
  tipo: string;
  camada: Camada;
  provedor: string | null;
  status: EstadoDoCorpo;
  vistoEm: string | null;
  aposentadoEm: string | null;
  navegador: string | null;
  host: string | null;
  guia: string | null;
  ref: string | null;
  conta: string | null;
  pai: Referencia | null;
  projeto: Referencia | null;
  ultimaMensagem: { volta: boolean; texto: string; em: string } | null;
}

export interface Computacao {
  geradaEm: string | null;
  maquinas: Maquina[];
  sessoesDoColab: SessaoDoColab[];
  workers: Worker[];
}

const VIAS: readonly string[] = ['grok', 'api', 'navegador', 'cli', 'origin', 'colab', 'vps'];

export function mapearComputacao(r: unknown): Computacao {
  const d = obj(r);
  return {
    geradaEm: txt(d.generated_at),
    maquinas: lista(d.vms).map((m) => {
      const run = obj(m.last_run);
      return {
        slug: txt(m.slug) ?? '',
        nome: txt(m.name) ?? txt(m.slug) ?? '(sem nome)',
        tipo: txt(m.kind) ?? 'cloud_vm',
        camada: camadaDe(m.camada, txt(m.kind) ?? 'cloud_vm'),
        provedor: txt(m.provider),
        via: VIAS.includes(String(m.via)) ? (m.via as Via) : null,
        status: estado(m.status),
        vistoEm: txt(m.last_seen_at),
        aposentadaEm: txt(m.retired_at),
        ref: txt(m.external_ref),
        link: txt(m.link),
        host: txt(m.host),
        maquina: txt(m.machine),
        gpu: txt(m.gpu),
        repo: txt(m.repo),
        branch: txt(m.branch),
        conta: txt(m.account_label),
        pai: ref(m.parent),
        projeto: ref(m.project),
        ultimaExecucao: Object.keys(run).length
          ? { estado: txt(run.state), resumo: txt(run.summary), branch: txt(run.branch), inicio: txt(run.started_at), fim: txt(run.ended_at), duracaoMin: num(run.duration_min) }
          : null,
      };
    }),
    sessoesDoColab: lista(d.colab_sessions).map((c) => ({
      nome: txt(c.session_name) ?? '(sessão)',
      runtime: txt(c.runtime),
      gpu: txt(c.gpu),
      estado: txt(c.state),
      cu: num(c.cu_used),
      inicio: txt(c.started_at),
      fim: txt(c.ended_at),
      duracaoMin: num(c.duration_min),
      log: txt(c.repo_log_path),
      projeto: ref(c.project),
    })),
    workers: lista(d.workers).map((w) => {
      const u = obj(w.last_message);
      return {
        slug: txt(w.slug) ?? '',
        nome: txt(w.name) ?? txt(w.slug) ?? '(sem nome)',
        tipo: txt(w.kind) ?? 'other',
        camada: camadaDe(w.camada, txt(w.kind) ?? 'other', 'browser'),
        provedor: txt(w.provider),
        status: estado(w.status),
        vistoEm: txt(w.last_seen_at),
        aposentadoEm: txt(w.retired_at),
        navegador: txt(w.browser),
        host: txt(w.host),
        guia: txt(w.tab_url),
        ref: txt(w.external_ref),
        conta: txt(w.account_label),
        pai: ref(w.parent),
        projeto: ref(w.project),
        ultimaMensagem: txt(u.text) ? { volta: u.direction === 'from_agent', texto: txt(u.text)!, em: txt(u.at) ?? '' } : null,
      };
    }),
  };
}

/** Família da máquina para as abas da página de VMs, pelo que o banco grava (tipo e via). */
export type Familia = 'grok' | 'cursor' | 'origin' | 'colab' | 'cli' | 'vps';
export function familiaDaMaquina(m: Pick<Maquina, 'tipo' | 'via'>): Familia {
  if (m.via === 'vps') return 'vps';
  if (m.via === 'origin') return 'origin';
  if (m.tipo === 'colab' || m.via === 'colab') return 'colab';
  if (m.tipo === 'cursor_cloud') return 'cursor';
  if (m.tipo === 'terminal' || m.via === 'cli') return 'cli';
  return 'grok';
}

export const NOME_DA_FAMILIA: Record<Familia, string> = {
  grok: 'Máquinas do Grok',
  cursor: 'Cursor Cloud',
  origin: 'Origin do Cursor',
  colab: 'Google Colab',
  cli: 'CLI local',
  vps: 'VPS',
};

export const NOME_DA_VIA: Record<Via, string> = {
  grok: 'pelo Grok',
  api: 'pela API',
  navegador: 'pelo navegador',
  cli: 'pela CLI',
  origin: 'pelo Origin',
  colab: 'pelo Colab',
  vps: 'na VPS',
};

const RESERVA_MS = 20_000;

/** As máquinas e os workers ao vivo. `aposentados` traz também os que já saíram de cena. */
export function useComputacao(
  tipo: 'vms' | 'workers',
  opcoes: { aposentados?: boolean; ligada?: boolean } = {},
): { dados: Computacao | null; carregando: boolean; erro: string | null; recarregar: () => void } {
  const { aposentados = false, ligada = true } = opcoes;
  const [dados, setDados] = useState<Computacao | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(ligada);
  const emCurso = useRef<AbortController | null>(null);

  const recarregar = useCallback(() => {
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    apiRequest<unknown>(`compute?kind=${tipo}${aposentados ? '&include_retired=true' : ''}`, { signal: c.signal })
      .then((r) => {
        setDados(mapearComputacao(r));
        setErro(null);
      })
      .catch((e) => {
        if (!c.signal.aborted) setErro(mensagemDeErro(e));
      })
      .finally(() => {
        if (!c.signal.aborted) setCarregando(false);
      });
  }, [tipo, aposentados]);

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

  return { dados, carregando, erro, recarregar };
}
