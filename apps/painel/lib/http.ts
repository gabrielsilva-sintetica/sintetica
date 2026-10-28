// Cliente HTTP único das telas: fala só com o BFF (/api/...), que repassa para /v1/painel/... da API.
// Erro de rede, resposta fora do envelope e erro do servidor viram ApiError, nunca dado de exemplo.

import { markMock } from './mock-flag';

export const API_BASE = '/api';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;

  constructor(message: string, opts: { status: number; code: string; requestId?: string }) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status;
    this.code = opts.code;
    this.requestId = opts.requestId;
  }
}

export interface ApiRequestInit {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** Corpo JSON (já em objeto). */
  json?: unknown;
  signal?: AbortSignal;
  /** Resposta 2xx que não é JSON (ex.: SSE de aprovação) conta como sucesso sem corpo. */
  aceitarCorpoQueNaoEJson?: boolean;
}

export function isAbort(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}

/** Texto curto, em PT-BR, para mostrar ao operador. */
export function mensagemDeErro(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return 'Falha inesperada ao falar com a API.';
}

function lerEnvelope(corpo: unknown): { code?: string; message?: string; requestId?: string } {
  if (corpo && typeof corpo === 'object' && 'error' in corpo) {
    const e = (corpo as { error?: unknown }).error;
    if (e && typeof e === 'object') {
      const o = e as Record<string, unknown>;
      return {
        code: typeof o.code === 'string' ? o.code : undefined,
        message: typeof o.message === 'string' ? o.message : undefined,
        requestId: typeof o.request_id === 'string' ? o.request_id : undefined,
      };
    }
  }
  return {};
}

/**
 * Chama `${API_BASE}/${path}`. `path` não leva a barra inicial, ex.: `tasks?status=ready`.
 * Devolve o JSON da resposta (ou `undefined` quando o corpo é vazio).
 */
export async function apiRequest<T = unknown>(path: string, init: ApiRequestInit = {}): Promise<T> {
  const url = `${API_BASE}/${path.replace(/^\/+/, '')}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body: string | undefined;
  if (init.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(init.json);
  }

  let res: Response;
  try {
    res = await fetch(url, { method: init.method ?? 'GET', headers, body, signal: init.signal });
  } catch (err) {
    if (isAbort(err)) throw err;
    throw new ApiError('Sem conexão com o servidor do painel.', { status: 0, code: 'network' });
  }

  if (res.headers.get('x-painel-mock') === '1') markMock();

  const texto = await res.text().catch(() => '');
  let corpo: unknown;
  if (texto) {
    try {
      corpo = JSON.parse(texto);
    } catch {
      if (res.ok && !init.aceitarCorpoQueNaoEJson) {
        throw new ApiError('A API devolveu uma resposta que não é JSON.', {
          status: res.status,
          code: 'invalid_response',
        });
      }
    }
  }

  if (!res.ok) {
    const env = lerEnvelope(corpo);
    throw new ApiError(env.message ?? `A API respondeu com erro ${res.status}.`, {
      status: res.status,
      code: env.code ?? `http_${res.status}`,
      requestId: env.requestId,
    });
  }
  return corpo as T;
}

/** GET que precisa devolver uma lista; qualquer outra forma é erro (não vira lista vazia). */
export async function apiList<T = unknown>(path: string, signal?: AbortSignal): Promise<T[]> {
  const dados = await apiRequest<unknown>(path, { signal });
  if (!Array.isArray(dados)) {
    throw new ApiError('A API devolveu um formato inesperado (era esperada uma lista).', {
      status: 200,
      code: 'invalid_response',
    });
  }
  return dados as T[];
}
