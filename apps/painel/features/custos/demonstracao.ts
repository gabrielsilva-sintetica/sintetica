// Ramo de demonstração dos custos: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import { mapearUso, montarCustos } from './api';
import type { CostDashboardData } from './types';

export async function carregarDemoCustos(dias: number): Promise<CostDashboardData> {
  const m = await import('./mock-custos');
  return montarCustos(mapearUso(m.MOCK_USO_POR_DIA), mapearUso(m.MOCK_USO_POR_CAMADA), mapearUso(m.MOCK_USO_POR_MODELO), dias);
}
