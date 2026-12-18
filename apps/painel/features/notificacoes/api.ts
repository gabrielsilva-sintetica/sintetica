// Notificações: GET notificacoes?estado=abertas|resolvidas|todas e PATCH notificacoes/{id} (vista, resolvida, reaberta).
// São as pendências que pedem uma ação do Gabriel (urgente) e os avisos dos agentes, gravadas por `painel.notificacao_criar`.

import { buscarLinhas } from '../../lib/api-dados';
import { apiRequest } from '../../lib/http';
import { type Linha, escolher, listaDeTexto, numeroOu, texto, textoOu } from '../../lib/valores';

export type Urgencia = 'urgente' | 'alta' | 'normal' | 'info';
export type EstadoDaNotificacao = 'aberta' | 'vista' | 'resolvida';
export type FiltroDeNotificacoes = 'abertas' | 'resolvidas';

export const URGENCIAS: readonly Urgencia[] = ['urgente', 'alta', 'normal', 'info'];
const ESTADOS: readonly EstadoDaNotificacao[] = ['aberta', 'vista', 'resolvida'];

export interface Notificacao {
  id: string;
  urgencia: Urgencia;
  titulo: string;
  corpo?: string;
  origem: string;
  passos: string[];
  link?: string;
  estado: EstadoDaNotificacao;
  ocorrencias: number;
  criada_em?: string;
  atualizada_em?: string;
  resolvida_em?: string;
  resolvida_por?: string;
}

export function mapearNotificacao(l: Linha): Notificacao {
  return {
    id: textoOu(l.id, ''),
    urgencia: escolher(l.urgencia, URGENCIAS, 'normal'),
    titulo: textoOu(l.titulo, '(sem título)'),
    corpo: texto(l.corpo) ?? undefined,
    origem: textoOu(l.origem, 'painel'),
    passos: listaDeTexto(l.passos),
    link: texto(l.link) ?? undefined,
    estado: escolher(l.estado, ESTADOS, 'aberta'),
    ocorrencias: numeroOu(l.ocorrencias, 1),
    criada_em: texto(l.criada_em) ?? undefined,
    atualizada_em: texto(l.atualizada_em) ?? undefined,
    resolvida_em: texto(l.resolvida_em) ?? undefined,
    resolvida_por: texto(l.resolvida_por) ?? undefined,
  };
}

export async function buscarNotificacoes(filtro: FiltroDeNotificacoes, signal?: AbortSignal): Promise<Notificacao[]> {
  const linhas = await buscarLinhas(`notificacoes?estado=${filtro}`, signal);
  return linhas.map(mapearNotificacao);
}

export async function marcarNotificacaoNaApi(id: string, estado: EstadoDaNotificacao): Promise<void> {
  await apiRequest(`notificacoes/${encodeURIComponent(id)}`, { method: 'PATCH', json: { estado } });
}

/** Quantas estão abertas (não resolvidas) e quantas delas são urgentes. */
export function contarAbertas(lista: readonly Notificacao[]): { abertas: number; urgentes: number } {
  const abertas = lista.filter((n) => n.estado !== 'resolvida');
  return { abertas: abertas.length, urgentes: abertas.filter((n) => n.urgencia === 'urgente').length };
}
