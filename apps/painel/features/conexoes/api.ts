// Conexões: GET connections e POST connections/{slug}/check (a verificação de verdade roda no servidor).

import { buscarLinhas } from '../../lib/api-dados';
import { apiRequest } from '../../lib/http';
import { type Linha, ehLinha, escolher, numero, texto, textoOu } from '../../lib/valores';
import type { ConnectionCheckResult, ConnectionKind, ConnectionRecord, ConnectionStatus } from './types';

const TIPOS: readonly ConnectionKind[] = ['api', 'mcp', 'cli', 'webhook'];
const ESTADOS: readonly ConnectionStatus[] = ['ok', 'degraded', 'down', 'unknown'];

export async function buscarConexoes(signal?: AbortSignal): Promise<ConnectionRecord[]> {
  const linhas = await buscarLinhas('connections', signal);
  return linhas.map(mapearConexao);
}

export function mapearResultado(v: unknown): ConnectionCheckResult | undefined {
  if (!ehLinha(v)) return undefined;
  return {
    status_code: numero(v.status_code) ?? undefined,
    latency_ms: numero(v.latency_ms) ?? undefined,
    message: texto(v.message) ?? undefined,
    checked_by: texto(v.checked_by) ?? undefined,
    timestamp: texto(v.timestamp) ?? undefined,
    raw: v,
  };
}

export function mapearConexao(c: Linha): ConnectionRecord {
  return {
    id: textoOu(c.id, ''),
    slug: textoOu(c.slug, ''),
    kind: escolher(c.kind, TIPOS, 'api'),
    name: textoOu(c.name, textoOu(c.slug, '(sem nome)')),
    base_url: texto(c.base_url) ?? undefined,
    doc_path: texto(c.doc_path) ?? undefined,
    secret_name: texto(c.secret_name) ?? undefined,
    has_vault_secret: typeof c.has_vault_secret === 'boolean' ? c.has_vault_secret : undefined,
    status: escolher(c.status, ESTADOS, 'unknown'),
    last_check_at: texto(c.last_check_at) ?? undefined,
    last_check_result: mapearResultado(c.last_check_result),
    notes: texto(c.notes) ?? undefined,
    expires_at: texto(c.expires_at) ?? undefined,
  };
}

/** Dispara a verificação no servidor e devolve o que ele registrou (status, data, resultado). */
export async function verificarConexaoNaApi(slug: string): Promise<Partial<ConnectionRecord>> {
  const r = await apiRequest<unknown>(`connections/${encodeURIComponent(slug)}/check`, { method: 'POST', json: {} });
  const d = ehLinha(r) ? r : {};
  return {
    status: escolher(d.status, ESTADOS, 'unknown'),
    last_check_at: texto(d.last_check_at) ?? undefined,
    last_check_result: mapearResultado(d.last_check_result),
  };
}

/** Grava a validade da chave: 'AAAA-MM-DD' ou null (sem expiração). PATCH connections/{slug}. */
export async function salvarExpiracaoNaApi(slug: string, expiresAt: string | null): Promise<void> {
  await apiRequest(`connections/${encodeURIComponent(slug)}`, { method: 'PATCH', json: { expires_at: expiresAt } });
}
