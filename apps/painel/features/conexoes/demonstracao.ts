// Ramo de demonstração das conexões: só é carregado (import dinâmico) quando emDemonstracao() é verdadeiro.
import { mapearConexao } from './api';
import type { ConnectionRecord } from './types';

export async function carregarDemoConexoes(): Promise<ConnectionRecord[]> {
  const { MOCK_CONNECTIONS } = await import('./mock-conexoes');
  return MOCK_CONNECTIONS.map((c) => mapearConexao({ ...c }));
}
