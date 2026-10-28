// Proxy do BFF do painel para a painel-api (`/v1/painel/*`).
// Sem dependência do Next: só Request/Response/fetch padrão, para testar com um servidor HTTP falso.
//
// O que ele garante:
// - a resposta da API é repassada SEM ser lida inteira (nada de arrayBuffer): SSE chega ao navegador à medida que sai;
// - cancelamento do navegador (request.signal) ou do corpo da resposta cancela a chamada à API;
// - o prazo de 20 s vale só até a API devolver os cabeçalhos (120 s nas rotas de stream, onde a API espera o agente
//   aceitar o turno); depois disso o corpo corre sem prazo;
// - erro de upstream sem JSON vira o envelope do contrato 06.

export const COOKIE_BFF = 'sintetica_session';
export const COOKIE_API = 'painel_session';

export const PRAZO_CABECALHOS_MS = 20_000;
export const PRAZO_CABECALHOS_STREAM_MS = 120_000;

export interface ProxyOpcoes {
  /** Base da painel-api, ex.: http://127.0.0.1:8080 (sem /v1/painel). */
  apiUrl: string;
  proxyKey?: string;
  method?: string;
  prazoCabecalhosMs?: number;
  fetchImpl?: typeof fetch;
}

const CODIGO_POR_STATUS: Record<number, string> = {
  400: 'validation_failed',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  413: 'validation_failed',
  422: 'validation_failed',
  429: 'rate_limited',
};

export function envelopeDeErro(code: string, message: string, status: number, details: unknown = []): Response {
  return new Response(
    JSON.stringify({ error: { code, message, details, request_id: crypto.randomUUID() } }),
    { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } },
  );
}

export function erroApiNaoConfigurada(): Response {
  return envelopeDeErro(
    'upstream_failed',
    'A API do painel não está configurada neste servidor (PAINEL_API_URL).',
    503,
  );
}

/** Rotas cuja resposta pode ser um fluxo SSE: o corpo não pode ser segurado e o prazo total não vale. */
export function ehRotaDeStream(method: string, caminho: string, accept?: string | null): boolean {
  if (accept && accept.toLowerCase().includes('text/event-stream')) return true;
  const m = method.toUpperCase();
  if (m === 'GET' && caminho === 'stream') return true;
  if (m === 'POST' && /^chat\/threads\/[^/]+\/messages$/.test(caminho)) return true;
  if (m === 'POST' && /^chat\/actions\/[^/]+\/(approve|reject)$/.test(caminho)) return true;
  return false;
}

export function lerCookie(cabecalho: string | null, nome: string): string | undefined {
  if (!cabecalho) return undefined;
  for (const parte of cabecalho.split(';')) {
    const i = parte.indexOf('=');
    if (i < 0) continue;
    if (parte.slice(0, i).trim() === nome) {
      const valor = parte.slice(i + 1).trim();
      return valor || undefined;
    }
  }
  return undefined;
}

// Cabeçalhos que não podem atravessar o proxy: os de conexão (o corpo é reencaminhado como fluxo) e os que já existiam
// na rota antes desta branch (cookie da API, credencial, cabeçalhos internos).
const NAO_REPASSAR = new Set([
  'connection',
  'keep-alive',
  'transfer-encoding',
  'content-length',
  'content-encoding',
  'upgrade',
  'te',
  'trailer',
  'set-cookie',
  'authorization',
]);

function cabecalhosDoCliente(upstream: Headers): Headers {
  const h = new Headers();
  upstream.forEach((valor, chave) => {
    const k = chave.toLowerCase();
    if (NAO_REPASSAR.has(k) || k.startsWith('x-painel-internal')) return;
    h.set(chave, valor);
  });
  return h;
}

function ehJson(h: Headers): boolean {
  return (h.get('content-type') ?? '').toLowerCase().includes('json');
}

function ehSse(h: Headers): boolean {
  return (h.get('content-type') ?? '').toLowerCase().includes('text/event-stream');
}

/** Repassa `request` para `${apiUrl}/v1/painel/${caminho}${search}` e devolve a resposta como fluxo. */
export async function proxyParaApi(request: Request, caminho: string, opts: ProxyOpcoes): Promise<Response> {
  const method = (opts.method ?? request.method).toUpperCase();
  const search = new URL(request.url).search;
  const alvo = `${opts.apiUrl.replace(/\/+$/, '')}/v1/painel/${caminho}${search}`;
  const stream = ehRotaDeStream(method, caminho, request.headers.get('accept'));
  const f = opts.fetchImpl ?? fetch;

  const temCorpo = !['GET', 'HEAD', 'DELETE'].includes(method);
  const corpo = temCorpo ? await request.text() : undefined;

  const cookieNavegador = request.headers.get('cookie');
  const h = new Headers();
  if (temCorpo) h.set('content-type', request.headers.get('content-type') || 'application/json');
  const accept = request.headers.get('accept');
  if (accept) h.set('accept', accept);
  const ultimoEvento = request.headers.get('last-event-id');
  if (ultimoEvento) h.set('last-event-id', ultimoEvento);
  if (opts.proxyKey) h.set('x-painel-proxy-key', opts.proxyKey);
  const sessaoBff = lerCookie(cookieNavegador, COOKIE_BFF);
  if (sessaoBff) h.set('x-painel-user-session', sessaoBff);
  const sessaoApi = lerCookie(cookieNavegador, COOKIE_API);
  if (sessaoApi) h.set('cookie', `${COOKIE_API}=${sessaoApi}`);

  // Cancelamento: o navegador saiu -> a chamada à API é abortada.
  const controle = new AbortController();
  const aoCancelar = () => controle.abort();
  if (request.signal.aborted) controle.abort();
  else request.signal.addEventListener('abort', aoCancelar, { once: true });

  const prazo = opts.prazoCabecalhosMs ?? (stream ? PRAZO_CABECALHOS_STREAM_MS : PRAZO_CABECALHOS_MS);
  let estourou = false;
  const relogio = setTimeout(() => {
    estourou = true;
    controle.abort();
  }, prazo);

  let up: Response;
  try {
    up = await f(alvo, { method, headers: h, body: corpo, signal: controle.signal, cache: 'no-store' });
  } catch {
    request.signal.removeEventListener('abort', aoCancelar);
    if (request.signal.aborted) return new Response(null, { status: 499 });
    if (estourou) {
      return envelopeDeErro(
        'upstream_failed',
        `A API do painel não respondeu em ${Math.round(prazo / 1000)} s.`,
        504,
      );
    }
    return envelopeDeErro('upstream_failed', 'Não consegui falar com a API do painel.', 502);
  } finally {
    clearTimeout(relogio);
  }

  // Erro da API sem JSON (proxy do Fly, página HTML de 502...) vira o envelope do contrato 06.
  if (up.status >= 400 && !ehJson(up.headers)) {
    const texto = await up.text().catch(() => '');
    const detalhe = texto.trim().slice(0, 200);
    const codigo = CODIGO_POR_STATUS[up.status] ?? 'upstream_failed';
    return envelopeDeErro(
      codigo,
      codigo === 'upstream_failed'
        ? `A API do painel respondeu com erro ${up.status}.`
        : `A API do painel recusou o pedido (${up.status}).`,
      up.status,
      detalhe ? [{ upstream: detalhe }] : [],
    );
  }

  const cabecalhos = cabecalhosDoCliente(up.headers);
  if (ehSse(up.headers) || stream) {
    cabecalhos.set('Cache-Control', 'no-store, no-transform');
    cabecalhos.set('X-Accel-Buffering', 'no');
  }
  const semCorpo = up.status === 204 || up.status === 205 || up.status === 304;
  return new Response(semCorpo ? null : up.body, { status: up.status, headers: cabecalhos });
}
