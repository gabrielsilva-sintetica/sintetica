// Ramo de demonstração dos projetos: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { ResultadoDeProjetos } from './api';

export async function carregarDemoProjetos(): Promise<ResultadoDeProjetos> {
  const { INITIAL_PROJECTS, INITIAL_DEMANDS } = await import('./fixtures');
  return { projects: INITIAL_PROJECTS, demands: INITIAL_DEMANDS, tasks: [] };
}
