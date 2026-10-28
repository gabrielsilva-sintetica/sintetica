// Ramo de demonstração do centro de comando: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { StreamEventPayload } from '../../lib/api-client';
import type { DadosDoCentro } from './types';

export async function carregarDemoCentro(): Promise<{ dados: DadosDoCentro; eventos: StreamEventPayload[] }> {
  const m = await import('../../lib/mock-data');
  const dados: DadosDoCentro = {
    agentes: m.MOCK_AGENTS.map((a) => ({
      slug: a.slug,
      nome: a.roleName,
      host: a.host,
      status: a.status === 'running' ? 'running' : a.status === 'offline' ? 'offline' : a.status === 'error' ? 'error' : 'idle',
      conta: a.activeAccount ?? null,
      progresso: a.progressPercent ?? null,
    })),
    execucoes: m.MOCK_RUNS.map((r) => ({
      id: r.id,
      titulo: r.taskTitle,
      agente: r.agentSlug,
      ferramenta: r.model,
      estado: r.status,
      progresso: r.progress,
      passo: r.currentStep,
    })),
    pendentes: m.MOCK_PENDING_ACTIONS.map((p) => ({
      id: p.id,
      agente: p.agentSlug,
      acao: p.action,
      descricao: p.description,
      criadoEm: p.createdAt,
    })),
    uso: {
      hojeUsd: m.MOCK_DAILY_USAGE.totalCostBrl / 5.85,
      tokensHoje: m.MOCK_DAILY_USAGE.tokensTotal,
      tokensCacheHoje: m.MOCK_DAILY_USAGE.tokensCached,
      serieUsd: [7, 10, 12, 15, 19, 21, m.MOCK_DAILY_USAGE.totalCostBrl / 5.85],
    },
  };
  return { dados, eventos: m.MOCK_INITIAL_EVENTS };
}
