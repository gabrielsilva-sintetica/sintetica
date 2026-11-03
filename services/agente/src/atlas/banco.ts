// Porta do Atlas para o Supabase (esquema `painel`) pela chave de serviço. Só RPCs: as tabelas do contrato
// (`docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`) não dão `select` direto ao `service_role`, as funções sim
// (migration 20261103000000). As rotinas (`registro-de-tarefas.ts`, `troca-de-contas.ts`, `rotinas.ts`) só falam com esta
// interface; o teste troca a implementação por uma em memória.
export interface Banco {
  /** POST /rest/v1/rpc/<fn> com o corpo da função (as funções do painel recebem `{ p: {...} }`) */
  rpc<T = unknown>(fn: string, corpo?: unknown): Promise<T>;
}

export function bancoPeloSupabase(supabaseUrl: string, supabaseKey: string, f: typeof fetch = fetch): Banco {
  return {
    rpc: async <T>(fn: string, corpo: unknown = {}) => {
      const r = await f(`${supabaseUrl}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, "Content-Type": "application/json", "Content-Profile": "painel", "Accept-Profile": "painel" },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(20_000),
      });
      const t = await r.text();
      const j: unknown = t ? JSON.parse(t) : null;
      if (!r.ok) {
        const m = j && typeof j === "object" && "message" in j ? String((j as { message: unknown }).message) : t.slice(0, 200);
        throw new Error(`Supabase ${r.status} em ${fn}: ${m}`);
      }
      return j as T;
    },
  };
}

/** Atalho: as funções do painel recebem um jsonb `p`. */
export const chamar = <T = unknown>(banco: Banco, fn: string, corpo: Record<string, unknown> = {}): Promise<T> => banco.rpc<T>(fn, { p: corpo });
