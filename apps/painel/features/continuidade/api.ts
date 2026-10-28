// Continuidade: GET continuity (lista), GET continuity/{id} (texto completo), GET projects, GET packets e POST packets (rascunho).

import { buscarLinhas, buscarOpcional, mapaDe } from '../../lib/api-dados';
import { ApiError, apiRequest } from '../../lib/http';
import { type Linha, ehLinha, escolher, listaDeTexto, texto, textoOu } from '../../lib/valores';
import { proximoNumeroDoDia } from './packet-generator';
import type { ContinuityDoc, ContinuityKind, ContinuityStructured, TaskPacketPayload } from './types';

const TIPOS: readonly ContinuityKind[] = ['session_md', 'execution_md', 'ritual', 'log', 'colab_log', 'report'];

export interface ResultadoDeContinuidade {
  docs: ContinuityDoc[];
  /** slugs e ids dos projetos conhecidos (para escolher o projeto do packet) */
  projetos: { id: string; slug: string; name: string }[];
}

export async function buscarContinuidade(signal?: AbortSignal): Promise<ResultadoDeContinuidade> {
  const [docs, projects] = await Promise.all([buscarLinhas('continuity', signal), buscarOpcional('projects', signal)]);
  return mapearContinuidade({ docs, projects });
}

export function mapearEstrutura(v: unknown): ContinuityStructured {
  const s = ehLinha(v) ? v : {};
  return {
    summary: textoOu(s.summary, ''),
    done: listaDeTexto(s.done),
    in_progress: listaDeTexto(s.in_progress),
    not_done: listaDeTexto(s.not_done),
    next_act: textoOu(s.next_act, ''),
    decisions: listaDeTexto(s.decisions),
    risks: listaDeTexto(s.risks),
    key_files: listaDeTexto(s.key_files),
    git_state: texto(s.git_state) ?? undefined,
  };
}

export function mapearDoc(d: Linha, slugPorId: Map<string, string>): ContinuityDoc {
  const projectId = texto(d.project_id);
  return {
    id: textoOu(d.id, ''),
    project_id: projectId ?? undefined,
    project_slug: projectId ? slugPorId.get(projectId) : undefined,
    repo: textoOu(d.repo, ''),
    path: textoOu(d.path, ''),
    kind: escolher(d.kind, TIPOS, 'session_md'),
    commit_sha: texto(d.commit_sha) ?? undefined,
    content_hash: textoOu(d.content_hash, ''),
    content_md: texto(d.content_md) ?? undefined,
    structured: mapearEstrutura(d.structured),
    created_at: textoOu(d.created_at, ''),
  };
}

/** Liga cada documento ao anterior do mesmo repo+path (outro conteúdo salvo antes) e numera as versões. */
export function mapearContinuidade(d: { docs: Linha[]; projects: Linha[] }): ResultadoDeContinuidade {
  const slugPorId = mapaDe(d.projects, 'id', 'slug');
  const docs = d.docs.map((x) => mapearDoc(x, slugPorId));

  const porArquivo = new Map<string, ContinuityDoc[]>();
  for (const doc of docs) {
    const k = `${doc.repo}::${doc.path}`;
    const l = porArquivo.get(k) ?? [];
    l.push(doc);
    porArquivo.set(k, l);
  }
  for (const versoes of porArquivo.values()) {
    versoes.sort((a, b) => b.created_at.localeCompare(a.created_at)); // mais nova primeiro
    versoes.forEach((v, i) => {
      v.version = versoes.length - i;
      v.previous_id = versoes[i + 1]?.id;
    });
  }

  const projetos = d.projects
    .map((p) => ({ id: textoOu(p.id, ''), slug: textoOu(p.slug, ''), name: textoOu(p.name, textoOu(p.slug, '')) }))
    .filter((p) => p.id && p.slug);
  return { docs, projetos };
}

export async function buscarDetalheDoc(id: string, signal?: AbortSignal): Promise<{ content_md?: string; project_id?: string }> {
  const r = await apiRequest<unknown>(`continuity/${encodeURIComponent(id)}`, { signal });
  const d = ehLinha(r) ? r : {};
  return { content_md: texto(d.content_md) ?? undefined, project_id: texto(d.project_id) ?? undefined };
}

export interface PacketCriado {
  code: string;
  status: string;
}

/**
 * Cria o rascunho em POST packets. Se o código do dia já existir (409), tenta o próximo número até 4 vezes.
 * `montar(seq)` devolve o packet com o número pedido.
 */
export async function criarRascunhoDePacket(montar: (seq: number) => TaskPacketPayload): Promise<PacketCriado> {
  const existentes = await buscarOpcional('packets');
  let seq = proximoNumeroDoDia(existentes.map((p) => textoOu(p.code, '')));
  let ultimoErro: unknown;
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    try {
      const r = await apiRequest<unknown>('packets', { method: 'POST', json: montar(seq) });
      const d = ehLinha(r) ? r : {};
      return { code: textoOu(d.code, montar(seq).code), status: textoOu(d.status, 'draft') };
    } catch (err) {
      ultimoErro = err;
      if (err instanceof ApiError && err.status === 409) {
        seq++;
        continue;
      }
      throw err;
    }
  }
  throw ultimoErro;
}
