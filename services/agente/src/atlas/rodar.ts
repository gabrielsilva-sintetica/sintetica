// Um pedido ao Atlas = um turno do laço de sempre (`executarTurno`), com todas as ferramentas do painel, em Claude Haiku
// 5.5 com esforço alto, na conta do Vega (do Fernando). Cada pedido abre uma conversa real "Atlas: …" no painel: é ela que
// liga o uso (`llm_usage`), a fila da VPS e as confirmações a uma conversa, como em qualquer conversa do Vega.
import { executarTurno, type Dependencias } from "../loop.ts";
import type { SseEvent } from "../events.ts";
import { lerResposta, NOME_DA_ORIGEM, textoDoPedido, type PedidoAoAtlas, type RespostaDoAtlas } from "./pedido.ts";

export interface PassoDoAtlas {
  ferramenta: string;
  ok: boolean;
  resumo: string;
}

export interface SaidaDoAtlas extends RespostaDoAtlas {
  atlas: {
    conversa: string;
    custo_usd: number;
    segundos: number;
    voltas: number;
    parada: string;
    passos: PassoDoAtlas[];
    confirmacao?: { action_id: string; ferramenta: string; resumo: string } | undefined;
  };
}

/** Abre a conversa do pedido no painel e devolve o id. */
export type AbrirConversa = (titulo: string, descricao: string) => Promise<string>;

/** RPC `painel.conversa_de_teste` (só cria a linha em `chat_threads`, sem abrir o Vega), pela chave de serviço do Supabase. */
export function abrirConversaPeloSupabase(supabaseUrl: string, supabaseKey: string, f: typeof fetch = fetch): AbrirConversa {
  return async (titulo, descricao) => {
    const r = await f(`${supabaseUrl}/rest/v1/rpc/conversa_de_teste`, {
      method: "POST",
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, "Content-Type": "application/json", "Content-Profile": "painel", "Accept-Profile": "painel" },
      body: JSON.stringify({ p: { titulo, descricao } }),
      signal: AbortSignal.timeout(15_000),
    });
    const j = (await r.json().catch(() => null)) as { id?: string } | null;
    if (!r.ok || !j?.id) throw new Error(`não consegui abrir a conversa do Atlas no painel (Supabase ${r.status})`);
    return j.id;
  };
}

const umaLinha = (t: string, n: number) => {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
};

export async function pedirAoAtlas(dep: Dependencias, abrir: AbrirConversa, pedido: PedidoAoAtlas, signal?: AbortSignal): Promise<SaidaDoAtlas> {
  const t0 = Date.now();
  const origem = pedido.origem ?? "vega";
  const conversa =
    pedido.conversa_do_atlas && dep.threads.obter(pedido.conversa_do_atlas)
      ? pedido.conversa_do_atlas
      : await abrir(`Atlas: ${umaLinha(pedido.pedido, 90)}`, `Pedido da camada 2 (${NOME_DA_ORIGEM[origem]} gerenciado) pelo MCP do Atlas: ${pedido.intencao}.`);
  let texto = "";
  let custo = 0;
  let voltas = 0;
  let parada = "end_turn";
  let erro: string | undefined;
  let confirmacao: SaidaDoAtlas["atlas"]["confirmacao"];
  const passos: PassoDoAtlas[] = [];
  const emit = (ev: SseEvent): void => {
    if (ev.event === "text_delta") texto += ev.data.text;
    else if (ev.event === "tool_result") passos.push({ ferramenta: ev.data.name, ok: ev.data.ok, resumo: ev.data.summary });
    else if (ev.event === "confirmation_request") confirmacao = { action_id: ev.data.action_id, ferramenta: ev.data.tool, resumo: ev.data.summary };
    else if (ev.event === "error") erro = `${ev.data.code}: ${ev.data.message}`;
    else if (ev.event === "done") {
      custo = ev.data.turn_cost_usd;
      voltas = ev.data.tool_rounds;
      parada = ev.data.stop_reason;
    }
  };
  await executarTurno(
    dep,
    { threadId: conversa, sessionId: "atlas-mcp", message: { kind: "user_text", text: textoDoPedido(pedido) }, mode: "chat", options: { esforco: "high" } },
    emit,
    signal,
  );
  const padrao: RespostaDoAtlas["status"] = erro ? "erro" : confirmacao ? "precisa_confirmacao" : "feito";
  const r = lerResposta(texto, padrao);
  if (erro && r.status !== "erro") r.ponteiros.push(`erro do laço: ${erro}`);
  if (erro && !r.resultado) r.resultado = erro;
  if (confirmacao) r.ponteiros.push(`confirmação aberta no painel: ${confirmacao.action_id} (${confirmacao.ferramenta})`);
  return { ...r, atlas: { conversa, custo_usd: custo, segundos: (Date.now() - t0) / 1000, voltas, parada, passos, ...(confirmacao ? { confirmacao } : {}) } };
}
