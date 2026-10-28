// Agentes e contas: GET agents, GET accounts (rótulo/estado, nunca credencial), GET runs e GET tasks (para o que cada agente faz agora).

import type { StreamEventPayload } from '../../lib/api-client';
import { buscarLinhas, buscarOpcional, execucaoAtiva, maisNovasPrimeiro } from '../../lib/api-dados';
import { type Linha, campo, ehLinha, escolher, listaDeTexto, numero, numeroOu, texto, textoOu } from '../../lib/valores';
import type { Agent, AgentKind, AgentStatus, AiAccount, AiAccountState, AiProvider, AuditVerdict } from './types';

export interface ExecucaoAtivaDoAgente {
  runId: string;
  agentId: string;
  taskId: string | null;
}

export interface ResultadoDeAgentes {
  agents: Agent[];
  accounts: AiAccount[];
  /** execuções vivas por id da execução (para ligar eventos ao agente) */
  execucoes: Record<string, ExecucaoAtivaDoAgente>;
  /** progresso (0 a 100) por id de tarefa */
  progressoDasTarefas: Record<string, number>;
}

const KINDS: readonly AgentKind[] = ['grok_bot', 'claude_code', 'antigravity', 'gpt', 'cursor_cloud', 'colab', 'sim_studio', 'panel_agent'];
const STATUS: readonly AgentStatus[] = ['online', 'idle', 'busy', 'offline', 'error'];
const PROVEDORES: readonly AiProvider[] = ['claude', 'antigravity', 'gpt', 'cursor', 'grok', 'colab'];
const ESTADOS_DE_CONTA: readonly AiAccountState[] = ['active', 'limit_reached', 'disabled'];

export async function buscarAgentes(signal?: AbortSignal): Promise<ResultadoDeAgentes> {
  const [agents, accounts, runs, tasks] = await Promise.all([
    buscarLinhas('agents', signal),
    buscarLinhas('accounts', signal),
    buscarOpcional('runs', signal),
    buscarOpcional('tasks', signal),
  ]);
  return mapearAgentes({ agents, accounts, runs, tasks });
}

export function mapearAgentes(d: { agents: Linha[]; accounts: Linha[]; runs: Linha[]; tasks: Linha[] }): ResultadoDeAgentes {
  const progressoDasTarefas: Record<string, number> = {};
  for (const t of d.tasks) {
    const id = texto(t.id);
    const p = numero(t.progress);
    if (id && p !== null) progressoDasTarefas[id] = p;
  }

  const execucoes: Record<string, ExecucaoAtivaDoAgente> = {};
  const ativaPorAgente = new Map<string, Linha>();
  for (const r of maisNovasPrimeiro(d.runs)) {
    const runId = texto(r.id);
    const agentId = texto(r.agent_id);
    if (!runId || !agentId || !execucaoAtiva(r)) continue;
    execucoes[runId] = { runId, agentId, taskId: texto(r.task_id) };
    if (!ativaPorAgente.has(agentId)) ativaPorAgente.set(agentId, r);
  }

  const agents = d.agents.map((a): Agent => {
    const id = textoOu(a.id, '');
    const ativa = ativaPorAgente.get(id);
    const taskId = ativa ? texto(ativa.task_id) : null;
    return {
      id,
      slug: textoOu(a.slug, ''),
      kind: escolher(a.kind, KINDS, 'panel_agent'),
      display_name: textoOu(a.display_name, textoOu(a.slug, '(sem nome)')),
      host: texto(a.host),
      status: escolher(a.status, STATUS, 'offline'),
      last_seen_at: texto(a.last_seen_at),
      capabilities: ehLinha(a.capabilities) ? a.capabilities : {},
      created_at: textoOu(a.created_at, ''),
      updated_at: textoOu(a.updated_at, ''),
      active_run_id: ativa ? texto(ativa.id) : null,
      current_step: ativa ? texto(ativa.summary) : null,
      progress_percent: taskId !== null ? (progressoDasTarefas[taskId] ?? null) : null,
      active_account: null,
    };
  });

  const accounts = d.accounts.map(
    (c): AiAccount => ({
      id: textoOu(c.id, ''),
      provider: escolher(c.provider, PROVEDORES, 'claude'),
      label: textoOu(c.label, ''),
      tier: texto(c.tier),
      state: escolher(c.state, ESTADOS_DE_CONTA, 'active'),
      limit_resets_at: texto(c.limit_resets_at),
      failover_order: numeroOu(c.failover_order, 0),
      notes: texto(c.notes),
      updated_at: textoOu(c.updated_at, ''),
    }),
  );

  return { agents, accounts, execucoes, progressoDasTarefas };
}

export interface EfeitoNosAgentes {
  estado: ResultadoDeAgentes;
  /** pede nova busca (ex.: troca de conta, execução nova) */
  refazer: boolean;
}

const AUDITORIAS: readonly AuditVerdict[] = ['ok', 'attention', 'fail'];

/** Aplica um evento do fluxo ao estado. Idempotente: o mesmo evento duas vezes dá o mesmo resultado. */
export function aplicarEventoNosAgentes(estado: ResultadoDeAgentes, ev: StreamEventPayload): EfeitoNosAgentes {
  const d = ehLinha(ev.data) ? ev.data : null;
  if (!d) return { estado, refazer: false };

  if (ev.type === 'agent') {
    const slug = texto(d.slug);
    if (!slug || !estado.agents.some((a) => a.slug === slug)) return { estado, refazer: slug !== null };
    return {
      refazer: false,
      estado: {
        ...estado,
        agents: estado.agents.map((a) =>
          a.slug !== slug
            ? a
            : {
                ...a,
                status: escolher(d.status, STATUS, a.status),
                last_seen_at: texto(d.last_seen_at) ?? a.last_seen_at,
              },
        ),
      },
    };
  }

  if (ev.type === 'run') {
    const runId = texto(d.id);
    const agentId = texto(d.agent_id);
    if (!runId || !agentId) return { estado, refazer: false };
    const ativa = execucaoAtiva({ state: d.state, ended_at: d.ended_at });
    const execucoes = { ...estado.execucoes };
    if (ativa) execucoes[runId] = { runId, agentId, taskId: texto(d.task_id) };
    else delete execucoes[runId];
    const taskId = texto(d.task_id);
    return {
      refazer: false,
      estado: {
        ...estado,
        execucoes,
        agents: estado.agents.map((a) =>
          a.id !== agentId
            ? a
            : ativa
              ? {
                  ...a,
                  active_run_id: runId,
                  current_step: texto(d.summary) ?? a.current_step,
                  progress_percent: taskId !== null ? (estado.progressoDasTarefas[taskId] ?? a.progress_percent) : a.progress_percent,
                }
              : a.active_run_id === runId
                ? { ...a, active_run_id: null, current_step: null, progress_percent: null }
                : a,
        ),
      },
    };
  }

  if (ev.type === 'task') {
    const id = texto(d.id);
    const p = numero(d.progress);
    if (!id || p === null) return { estado, refazer: false };
    const progressoDasTarefas = { ...estado.progressoDasTarefas, [id]: p };
    const agentesAfetados = new Set(Object.values(estado.execucoes).filter((x) => x.taskId === id).map((x) => x.agentId));
    return {
      refazer: false,
      estado: {
        ...estado,
        progressoDasTarefas,
        agents: estado.agents.map((a) => (agentesAfetados.has(a.id) ? { ...a, progress_percent: p } : a)),
      },
    };
  }

  if (ev.type === 'event') {
    const tipo = texto(d.type);
    const dados = campo(d, 'data');

    if (tipo === 'account_limit_reached') {
      const rotulo = texto(campo(dados, 'account'));
      const volta = texto(campo(dados, 'resets_at'));
      const conhece = !!rotulo && estado.accounts.some((c) => c.label === rotulo);
      return {
        refazer: true,
        estado: conhece
          ? {
              ...estado,
              accounts: estado.accounts.map((c) =>
                c.label === rotulo ? { ...c, state: 'limit_reached', limit_resets_at: volta ?? c.limit_resets_at } : c,
              ),
            }
          : estado,
      };
    }
    if (tipo === 'account_switched') return { estado, refazer: true };

    const runId = texto(d.run_id);
    const execucao = runId ? estado.execucoes[runId] : undefined;
    if (!execucao) return { estado, refazer: false };
    const percent = numero(campo(dados, 'percent'));
    const passo = texto(campo(dados, 'current_step'));
    const auditoria = campo(dados, 'audit');
    const veredito = texto(campo(auditoria, 'verdict'));
    const conta = texto(campo(dados, 'account'));
    if (percent === null && passo === null && veredito === null && conta === null) return { estado, refazer: false };
    return {
      refazer: false,
      estado: {
        ...estado,
        agents: estado.agents.map((a) =>
          a.id !== execucao.agentId
            ? a
            : {
                ...a,
                progress_percent: percent ?? a.progress_percent,
                current_step: passo ?? a.current_step,
                audit_verdict: veredito && (AUDITORIAS as readonly string[]).includes(veredito) ? (veredito as AuditVerdict) : a.audit_verdict,
                audit_notes: veredito ? listaDeTexto(campo(auditoria, 'notes')) : a.audit_notes,
                active_account: conta ?? a.active_account,
              },
        ),
      },
    };
  }

  return { estado, refazer: false };
}
