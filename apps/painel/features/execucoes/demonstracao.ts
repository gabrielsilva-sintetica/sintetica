// Ramo de demonstração das execuções: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { ResultadoDeExecucoes } from './api';

export async function carregarDemoExecucoes(): Promise<ResultadoDeExecucoes> {
  const { INITIAL_EVENTS, INITIAL_RUNS } = await import('./fixtures');
  return { events: INITIAL_EVENTS, runs: INITIAL_RUNS, nomes: { execucoes: {}, agentes: {}, projetos: {}, tarefas: {} } };
}
