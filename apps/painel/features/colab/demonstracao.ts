// Ramo de demonstração do Colab: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import type { ResultadoDeColab } from './api';

export async function carregarDemoColab(): Promise<ResultadoDeColab> {
  const { MOCK_COLAB_JOBS, MOCK_COLAB_SUMMARY } = await import('./mock-colab');
  return { jobs: MOCK_COLAB_JOBS, summary: MOCK_COLAB_SUMMARY };
}
