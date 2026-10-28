// Ramo de demonstração dos agentes: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { ResultadoDeAgentes } from './api';

export async function carregarDemoAgentes(): Promise<ResultadoDeAgentes> {
  const { INITIAL_AGENTS, INITIAL_AI_ACCOUNTS } = await import('./fixtures');
  return { agents: INITIAL_AGENTS, accounts: INITIAL_AI_ACCOUNTS, execucoes: {}, progressoDasTarefas: {} };
}
