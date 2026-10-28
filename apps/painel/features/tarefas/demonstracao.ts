// Ramo de demonstração das tarefas: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { ResultadoDeTarefas } from './api';

export async function carregarDemoTarefas(): Promise<ResultadoDeTarefas> {
  const { INITIAL_TASKS, INITIAL_PACKETS } = await import('./fixtures');
  return { tasks: INITIAL_TASKS, packets: INITIAL_PACKETS, slugsDosAgentes: {} };
}
