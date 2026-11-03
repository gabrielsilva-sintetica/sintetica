// Porta do Atlas para o Supabase (esquema `painel`) pela chave de serviço: RPCs e tabelas do contrato
// `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`. As rotinas (`registro-de-tarefas.ts`, `troca-de-contas.ts`,
// `rotinas.ts`) só falam com esta interface; o teste troca a implementação por uma em memória.
export interface Banco {
  /** POST /rest/v1/rpc/<fn> */
  rpc<T = unknown>(fn: string, corpo?: unknown): Promise<T>;
  /** GET /rest/v1/<tabela>?<consulta> (consulta no formato do PostgREST, ex.: `estado=eq.parada&select=id`) */
  ler<T = Record<string, unknown>>(tabela: string, consulta?: string): Promise<T[]>;
  inserir<T = Record<string, unknown>>(tabela: string, linha: Record<string, unknown>): Promise<T>;
  /** PATCH /rest/v1/<tabela>?<filtro>; devolve as linhas alteradas */
  atualizar<T = Record<string, unknown>>(tabela: string, filtro: string, mudanca: Record<string, unknown>): Promise<T[]>;
}

export function bancoPeloSupabase(supabaseUrl: string, supabaseKey: string, f: typeof fetch = fetch): Banco {
  const cab = (extra: Record<string, string> = {}) => ({
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
    "Content-Profile": "painel",
    "Accept-Profile": "painel",
    ...extra,
  });
  const chamar = async (url: string, init: RequestInit): Promise<unknown> => {
    const r = await f(url, { ...init, signal: AbortSignal.timeout(20_000) });
    const t = await r.text();
    const j: unknown = t ? JSON.parse(t) : null;
    if (!r.ok) {
      const m = j && typeof j === "object" && "message" in j ? String((j as { message: unknown }).message) : t.slice(0, 200);
      throw new Error(`Supabase ${r.status}: ${m}`);
    }
    return j;
  };
  const base = `${supabaseUrl}/rest/v1`;
  return {
    rpc: async <T>(fn: string, corpo: unknown = {}) => (await chamar(`${base}/rpc/${fn}`, { method: "POST", headers: cab(), body: JSON.stringify(corpo) })) as T,
    ler: async <T>(tabela: string, consulta = "") => (await chamar(`${base}/${tabela}${consulta ? `?${consulta}` : ""}`, { headers: cab() })) as T[],
    inserir: async <T>(tabela: string, linha: Record<string, unknown>) => {
      const r = (await chamar(`${base}/${tabela}`, { method: "POST", headers: cab({ Prefer: "return=representation" }), body: JSON.stringify(linha) })) as T[];
      return r[0] as T;
    },
    atualizar: async <T>(tabela: string, filtro: string, mudanca: Record<string, unknown>) =>
      (await chamar(`${base}/${tabela}?${filtro}`, { method: "PATCH", headers: cab({ Prefer: "return=representation" }), body: JSON.stringify(mudanca) })) as T[],
  };
}
