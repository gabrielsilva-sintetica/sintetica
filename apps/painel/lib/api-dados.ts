// Buscas e mapas compartilhados pelos hooks das telas (agentes, projetos, execuções e tarefas se enriquecem entre si).

import { apiList } from './http';
import { type Linha, ehLinha, texto } from './valores';

export function buscarLinhas(caminho: string, signal?: AbortSignal): Promise<Linha[]> {
  return apiList<unknown>(caminho, signal).then((l) => l.filter(ehLinha));
}

/**
 * Busca de enriquecimento: se falhar, a tela segue sem esse complemento (o dado principal continua vindo da API).
 * Cancelamento (AbortError) sempre propaga.
 */
export async function buscarOpcional(caminho: string, signal?: AbortSignal): Promise<Linha[]> {
  try {
    return await buscarLinhas(caminho, signal);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') throw err;
    return [];
  }
}

export function mapaDe(linhas: Linha[], chave: string, valor: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const l of linhas) {
    const k = texto(l[chave]);
    const v = texto(l[valor]);
    if (k && v) m.set(k, v);
  }
  return m;
}

export const ESTADOS_DE_EXECUCAO_ENCERRADA = ['finished', 'error'] as const;

export function execucaoAtiva(run: Linha): boolean {
  const estado = texto(run.state);
  return !run.ended_at && estado !== null && !(ESTADOS_DE_EXECUCAO_ENCERRADA as readonly string[]).includes(estado);
}

/** Execuções da mais nova para a mais antiga (started_at em ISO compara como texto). */
export function maisNovasPrimeiro(runs: Linha[]): Linha[] {
  return [...runs].sort((a, b) => (texto(b.started_at) ?? '').localeCompare(texto(a.started_at) ?? ''));
}
