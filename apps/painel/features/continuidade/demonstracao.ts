// Ramo de demonstração da continuidade: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { ResultadoDeContinuidade } from './api';

export async function carregarDemoContinuidade(): Promise<ResultadoDeContinuidade> {
  const { MOCK_CONTINUITY_DOCS } = await import('./mock-continuidade');
  const slugs = Array.from(new Set(MOCK_CONTINUITY_DOCS.map((d) => d.project_slug).filter((s): s is string => !!s)));
  return {
    docs: MOCK_CONTINUITY_DOCS,
    projetos: slugs.map((slug) => ({ id: slug, slug, name: slug })),
  };
}
