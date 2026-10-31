// Índice leve dos repositórios (31/10): `achar_no_repo` consulta `painel.repo_achar` (migration 20261031235500), que um
// script sem IA da VPS mantém a cada commit (`scripts/eficiencia/indexar-repos.mjs`). Acha arquivo, função, classe, rota,
// tabela ou título de MD por nome em milissegundos, sem gastar volta lendo árvore ou arquivo. Medido no mesmo dia: cada volta
// do Vega relê a BASE do cache (~237 mil tokens, ~US$ 0,07); achar o lugar aqui e mandar UMA leitura ao Cloud Cursor
// substitui duas ou três voltas de árvore, busca e arquivo.
import { z } from "zod";
import { ErroDeFerramenta, type ToolDef, type ToolOutput } from "./tipos.ts";

const esquema = z.strictObject({
  q: z.string().min(2).max(200).describe("nome ou pedaço: função, classe, rota (/v1/...), tabela (painel.x), ferramenta, arquivo ou título de MD"),
  repo: z.string().max(200).optional().describe("dono/nome; sem ele procura em todos os repositórios indexados (sintetica e aprendizado-frontend)"),
  limite: z.number().int().min(1).max(50).optional(),
});

function inputSchema(s: z.ZodObject): Record<string, unknown> {
  const { $schema: _x, ...r } = z.toJSONSchema(s, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return r;
}

export async function acharNoRepo(p: z.infer<typeof esquema>, env: NodeJS.ProcessEnv = process.env, f: typeof fetch = fetch): Promise<unknown> {
  const url = env.A2A_SUPABASE_URL?.replace(/\/+$/, "");
  const chave = env.A2A_SUPABASE_KEY;
  if (!url || !chave) throw new ErroDeFerramenta("Índice indisponível: faltam A2A_SUPABASE_URL e A2A_SUPABASE_KEY.");
  const r = await f(`${url}/rest/v1/rpc/repo_achar`, {
    method: "POST",
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Profile": "painel", "Content-Type": "application/json" },
    body: JSON.stringify({ p: { q: p.q, repo: p.repo, limite: p.limite ?? 12 } }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!r.ok) throw new ErroDeFerramenta(`Índice respondeu HTTP ${r.status}.`);
  return r.json();
}

export const INDICE: ToolDef[] = [
  {
    name: "achar_no_repo",
    class: "read",
    description:
      "Índice dos repositórios por código (sem IA, custo ~0, atualizado a cada commit): acha onde está um arquivo, função, classe, rota, tabela, ferramenta ou título de MD pelo nome, com caminho, tipo, linhas e os símbolos que bateram. Use PRIMEIRO, antes de qualquer leitura; com o caminho em mãos, mande a leitura ou a mudança a repo_pelo_cursor numa chamada só.",
    schema: esquema,
    inputSchema: inputSchema(esquema),
    descrever: (a) => `Índice: "${(a as z.infer<typeof esquema>).q}"`.slice(0, 140),
    async executar(_ctx, a): Promise<ToolOutput> {
      const x = esquema.parse(a);
      const data = (await acharNoRepo(x)) as { resultados?: unknown[] };
      return { data, origem: `achar_no_repo:${x.q}`, resumo: `${data.resultados?.length ?? 0} lugar(es) no índice` };
    },
  },
];
