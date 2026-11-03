// O Atlas no chat (pedido do Gabriel, 02/11: "a visualização no chat do VEGA, quando uma tarefa do Atlas estiver sendo
// executada, com a identidade dele aparecendo dentro do chat, similar ao que fazemos quando executamos o Distilla").
// A chamada MCP `pedir_ao_atlas` vira eventos `subagent` (agent "atlas"): `start` com o pedido, um par
// `round_start`/`round_done` por passo que ele fez (ferramenta e resumo) e `done` com o resultado. A painel-api grava os
// mesmos campos no bloco `execucoes`, então a conversa reaberta mostra o cartão igual.
import type { SseEvent } from "../events.ts";

export const NOME_DO_ATLAS = "Atlas";

/** Saída da ferramenta MCP `pedir_ao_atlas` (services/agente/src/atlas). */
export interface SaidaDoAtlas {
  status?: string;
  resultado?: string;
  agente_escolhido?: string;
  atlas?: { conversa?: string; custo_usd?: number; segundos?: number; passos?: (string | { ferramenta?: string; ok?: boolean; resumo?: string })[] };
}

/** A ferramenta do Atlas no MCP (o nome pode vir com o prefixo do servidor). */
export const ehAtlas = (nome: string): boolean => /(^|__)pedir_ao_atlas$/.test(nome);

const curto = (t: string, n: number) => {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
};

/** O pedido que o VEGA ou o Edwin mandou, em uma linha, para o topo do cartão. */
export function missaoDoAtlas(entrada: unknown): string {
  const e = (entrada ?? {}) as { pedido?: unknown; intencao?: unknown };
  const pedido = typeof e.pedido === "string" ? e.pedido : "";
  return curto(pedido || String(e.intencao ?? "pedido ao Atlas"), 240);
}

const NOME_DO_PASSO: Record<string, string> = {
  classificar_e_organizar: "tarefas e demandas",
  registrar_atividade_cliente: "atividade no CRM",
  gravar_negocio_crm: "negócio no CRM",
  ver_cliente: "ficha do cliente",
  ver_crm: "esteira do CRM",
  listar_tarefas: "lista de tarefas",
  listar_projetos: "projetos",
  ver_tarefa: "tarefa",
  pedir_a_vps: "fila da VPS",
  repo_pelo_cursor: "repositório pelo Cursor",
  ler_md_repositorio: "MD do repositório",
  ler_arquivo_repo: "arquivo do repositório",
  achar_no_repo: "índice do repositório",
  edwin_ver_pedido: "pedido do Edwin",
  edwin_gravar_blocos: "blocos do Edwin",
  pedir_ao_bot_central: "bot central da frota",
  falar_com_agente: "agente da frota",
  terminal: "terminal",
};

export function eventosDoAtlas(toolUseId: string, saida: SaidaDoAtlas, erro: boolean): SseEvent[] {
  const base = { tool_use_id: toolUseId, agent: "atlas" as const, name: NOME_DO_ATLAS };
  const passos = (saida.atlas?.passos ?? []).slice(0, 12).map((x) => (typeof x === "string" ? { ferramenta: x } : x));
  const eventos: SseEvent[] = [];
  passos.forEach((p, i) => {
    const ferramenta = p.ferramenta ?? "ferramenta";
    eventos.push({ event: "subagent", data: { ...base, phase: "round_start", round: i + 1, total_rounds: passos.length, summary: NOME_DO_PASSO[ferramenta] ?? ferramenta } });
    eventos.push({ event: "subagent", data: { ...base, phase: "round_done", round: i + 1, summary: curto(p.resumo ?? (p.ok === false ? "falhou" : "feito"), 160), ok: p.ok !== false } });
  });
  const segundos = saida.atlas?.segundos ? ` · ${Math.round(saida.atlas.segundos)} s` : "";
  const custo = typeof saida.atlas?.custo_usd === "number" ? ` · US$ ${saida.atlas.custo_usd.toFixed(4)}` : "";
  const resumo = `${curto(saida.resultado ?? saida.status ?? "", 420)}${segundos}${custo}`;
  if (erro || saida.status === "erro") eventos.push({ event: "subagent", data: { ...base, phase: "error", summary: resumo } });
  else eventos.push({ event: "subagent", data: { ...base, phase: "done", summary: resumo, ok: saida.status !== "precisa_confirmacao" } });
  return eventos;
}
