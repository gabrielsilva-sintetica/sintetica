// API falsa para os testes: troca o fetch global por um roteador de rotas do BFF (/api/...).
// Cada rota responde com JSON; rota sem resposta definida devolve 404 com o envelope de erro do contrato 06.
import { vi } from 'vitest';

/** Valor que uma função de resposta devolve para responder com erro HTTP. */
export class Falha {
  constructor(
    readonly status: number,
    readonly corpo: unknown,
  ) {}
}

export function falhaDaApi(status: number, code: string, message: string): Falha {
  return new Falha(status, { error: { code, message, details: [], request_id: 'teste' } });
}

export interface Chamada {
  metodo: string;
  caminho: string; // sem o prefixo /api/, com a query
  corpo: unknown;
}

export type Resposta = object | string | number | boolean | null | ((chamada: Chamada) => unknown);

export interface Rota {
  metodo?: string;
  /** texto exato do caminho (sem /api/) ou expressão regular */
  caminho: string | RegExp;
  resposta: Resposta;
  status?: number;
  cabecalhos?: Record<string, string>;
  /** corpo cru (ex.: texto que não é JSON); substitui `resposta` */
  corpoCru?: string;
}

export interface ApiFalsa {
  chamadas: Chamada[];
  rotas: Rota[];
  /** acrescenta/substitui rotas (a última definida vence) */
  definir: (...novas: Rota[]) => void;
  /** chamadas cujo caminho começa com o texto dado */
  chamadasPara: (prefixo: string, metodo?: string) => Chamada[];
}

function casa(rota: Rota, metodo: string, caminho: string): boolean {
  if ((rota.metodo ?? 'GET').toUpperCase() !== metodo) return false;
  const base = caminho.split('?')[0];
  return typeof rota.caminho === 'string' ? rota.caminho === caminho || rota.caminho === base : rota.caminho.test(caminho);
}

export function instalarApiFalsa(rotas: Rota[] = []): ApiFalsa {
  const api: ApiFalsa = {
    chamadas: [],
    rotas: [...rotas],
    definir: (...novas) => {
      api.rotas.unshift(...novas);
    },
    chamadasPara: (prefixo, metodo) =>
      api.chamadas.filter((c) => c.caminho.startsWith(prefixo) && (metodo === undefined || c.metodo === metodo.toUpperCase())),
  };

  vi.stubGlobal(
    'fetch',
    vi.fn(async (entrada: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.pathname + entrada.search : entrada.url;
      const metodo = (init?.method ?? 'GET').toUpperCase();
      const caminho = url.replace(/^\/api\//, '');
      let corpo: unknown;
      if (typeof init?.body === 'string' && init.body) {
        try {
          corpo = JSON.parse(init.body);
        } catch {
          corpo = init.body;
        }
      }
      const chamada: Chamada = { metodo, caminho, corpo };
      api.chamadas.push(chamada);

      if (init?.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

      const rota = api.rotas.find((r) => casa(r, metodo, caminho));
      if (!rota) {
        return new Response(
          JSON.stringify({ error: { code: 'not_found', message: `Rota sem resposta no teste: ${metodo} ${caminho}`, details: [], request_id: 'teste' } }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        );
      }
      const valor = typeof rota.resposta === 'function' ? (rota.resposta as (c: Chamada) => unknown)(chamada) : rota.resposta;
      if (valor instanceof Error) throw valor;
      if (valor instanceof Falha) {
        return new Response(JSON.stringify(valor.corpo), { status: valor.status, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(rota.corpoCru ?? JSON.stringify(valor), {
        status: rota.status ?? 200,
        headers: { 'Content-Type': 'application/json', ...(rota.cabecalhos ?? {}) },
      });
    }),
  );
  return api;
}

/** Resposta de erro no envelope do contrato 06. */
export function erroDaApi(status: number, code: string, message: string): Pick<Rota, 'status' | 'resposta'> {
  return { status, resposta: { error: { code, message, details: [], request_id: 'teste' } } };
}

/** Rota de lista (GET) com os itens dados. */
export function lista(caminho: string | RegExp, itens: unknown[]): Rota {
  return { caminho, resposta: itens };
}

/** Faz o fetch falhar como se a rede tivesse caído. */
export function redeCaida(): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }),
  );
}
