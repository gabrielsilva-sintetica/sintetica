// Centro de comando: GET agents, runs, tasks, commands (pendentes = awaiting_confirmation) e usage?group=day.
// Aprovar/recusar: POST commands/{id}/confirm e commands/{id}/cancel.

import { buscarLinhas, buscarOpcional, execucaoAtiva, mapaDe, maisNovasPrimeiro } from '../../lib/api-dados';
import { apiRequest } from '../../lib/http';
import { type Linha, ehLinha, escolher, numero, texto, textoOu } from '../../lib/valores';
import { dataEmSaoPaulo, mapearUso } from '../custos/api';
import type { CentroAgente, CentroExecucao, CentroPendente, CentroUso, DadosDoCentro, EstadoDoAgente } from './types';

const ROTULO_DE_COMANDO: Record<string, string> = {
  start_task: 'Iniciar tarefa',
  send_message: 'Enviar mensagem ao agente',
  pause: 'Pausar execução',
  resume: 'Retomar execução',
  stop: 'Parar execução',
  switch_account: 'Trocar de conta',
  run_colab_job: 'Rodar job no Colab',
  delegate_cursor: 'Delegar ao Cursor',
};

export async function buscarCentro(signal?: AbortSignal): Promise<DadosDoCentro> {
  const dia = dataEmSaoPaulo(new Date());
  const [agents, runs, commands, tasks, uso] = await Promise.all([
    buscarLinhas('agents', signal),
    buscarLinhas('runs', signal),
    buscarLinhas('commands', signal),
    buscarOpcional('tasks', signal),
    apiRequest<unknown>(`usage?group=day&from=${dia}&to=${dia}`, { signal }),
  ]);
  return montarCentro({ agents, runs, commands, tasks, uso });
}

function resumoDoComando(payload: unknown): string {
  if (!ehLinha(payload)) return '';
  for (const chave of ['summary', 'text', 'packet_code', 'to_account', 'session_name']) {
    const v = texto(payload[chave]);
    if (v) return v;
  }
  const bruto = JSON.stringify(payload);
  return bruto.length > 160 ? `${bruto.slice(0, 157)}…` : bruto;
}

export function montarCentro(d: { agents: Linha[]; runs: Linha[]; commands: Linha[]; tasks: Linha[]; uso: unknown }): DadosDoCentro {
  const slugs = mapaDe(d.agents, 'id', 'slug');
  const titulos = mapaDe(d.tasks, 'id', 'title');
  const progressoDaTarefa = new Map<string, number>();
  for (const t of d.tasks) {
    const id = texto(t.id);
    const p = numero(t.progress);
    if (id && p !== null) progressoDaTarefa.set(id, p);
  }

  const ativas = maisNovasPrimeiro(d.runs).filter(execucaoAtiva);
  const ativaPorAgente = new Map<string, Linha>();
  for (const r of ativas) {
    const a = texto(r.agent_id);
    if (a && !ativaPorAgente.has(a)) ativaPorAgente.set(a, r);
  }

  const agentes = d.agents.map((a): CentroAgente => {
    const id = textoOu(a.id, '');
    const status = escolher(a.status, ['online', 'idle', 'busy', 'offline', 'error'] as const, 'offline');
    const ativa = ativaPorAgente.get(id);
    const taskId = ativa ? texto(ativa.task_id) : null;
    const estado: EstadoDoAgente = status === 'busy' ? 'running' : status === 'error' ? 'error' : status === 'offline' ? 'offline' : 'idle';
    return {
      slug: textoOu(a.slug, ''),
      nome: textoOu(a.display_name, textoOu(a.slug, '(sem nome)')),
      host: texto(a.host),
      status: estado,
      conta: null,
      progresso: taskId ? (progressoDaTarefa.get(taskId) ?? null) : null,
    };
  });

  const execucoes = ativas.map((r): CentroExecucao => {
    const taskId = texto(r.task_id);
    const agentId = texto(r.agent_id);
    return {
      id: textoOu(r.id, ''),
      titulo: (taskId ? titulos.get(taskId) : undefined) ?? texto(r.summary) ?? '(execução sem tarefa)',
      agente: agentId ? (slugs.get(agentId) ?? null) : null,
      ferramenta: textoOu(r.tool, ''),
      estado: textoOu(r.state, ''),
      progresso: taskId ? (progressoDaTarefa.get(taskId) ?? null) : null,
      passo: texto(r.summary),
    };
  });

  const pendentes = d.commands
    .filter((c) => c.status === 'awaiting_confirmation')
    .map((c): CentroPendente => {
      const alvo = texto(c.target_agent_id);
      const tipo = textoOu(c.kind, 'comando');
      return {
        id: textoOu(c.id, ''),
        agente: alvo ? (slugs.get(alvo) ?? 'agente') : 'agente',
        acao: ROTULO_DE_COMANDO[tipo] ?? tipo,
        descricao: resumoDoComando(c.payload),
        criadoEm: textoOu(c.created_at, ''),
      };
    });

  return { agentes, execucoes, pendentes, uso: montarUsoDoCentro(d.uso) };
}

export function montarUsoDoCentro(bruto: unknown): CentroUso {
  const u = mapearUso(bruto);
  const grupos = u.groups ?? [];
  const hoje = grupos.find((g) => g.key === dataEmSaoPaulo(new Date())) ?? null;
  const somaDeTokens = (t: { input_tokens: number; output_tokens: number; cache_read_tokens: number; cache_write_tokens: number }) =>
    t.input_tokens + t.output_tokens + t.cache_read_tokens + t.cache_write_tokens;
  return {
    hojeUsd: hoje ? hoje.cost_usd : u.groups === null ? u.total.cost_usd : 0,
    tokensHoje: hoje ? somaDeTokens(hoje) : u.groups === null ? somaDeTokens(u.total) : 0,
    tokensCacheHoje: hoje ? hoje.cache_read_tokens : u.groups === null ? u.total.cache_read_tokens : 0,
    serieUsd: grupos.map((g) => g.cost_usd),
  };
}

export async function responderPendente(id: string, aprovar: boolean): Promise<void> {
  await apiRequest(`commands/${encodeURIComponent(id)}/${aprovar ? 'confirm' : 'cancel'}`, { method: 'POST', json: {} });
}
