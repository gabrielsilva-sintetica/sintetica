// Banco em memória para testar as rotinas do Atlas sem Supabase: entende só os filtros PostgREST que elas usam
// (`col=eq.x`, `col=in.(a,b)`, `col=gte.x`, `metadata->>chave=not.is.null`) e as RPCs `trocar_conta`, `talk_to_agent` e
// `atlas_limpar_finalizadas` do contrato (as reais vêm da migration da sessão Supabase).
import type { Banco } from "../../src/atlas/banco.ts";

type Linha = Record<string, unknown>;

function valor(l: Linha, col: string): unknown {
  const [campo, chave] = col.split("->>");
  return chave ? (l[campo!] as Linha | null | undefined)?.[chave] : l[campo!];
}

function casa(l: Linha, consulta: string): boolean {
  for (const par of new URLSearchParams(consulta)) {
    const [col, exp] = par;
    if (["select", "order", "limit"].includes(col)) continue;
    const v = valor(l, col);
    const [op, ...resto] = exp.split(".");
    const arg = resto.join(".");
    if (op === "eq" && String(v) !== arg) return false;
    if (op === "in" && !arg.slice(1, -1).split(",").includes(String(v))) return false;
    if (op === "gte" && !(String(v) >= arg)) return false;
    if (op === "not" && arg === "is.null" && (v === null || v === undefined)) return false;
  }
  return true;
}

export interface BancoFalso extends Banco {
  tabelas: Record<string, Linha[]>;
  chamadas: { fn: string; corpo: unknown }[];
  falarCom: { agent: string; text: string }[];
}

export function criarBancoFalso(inicial: Record<string, Linha[]> = {}, agora: () => Date = () => new Date()): BancoFalso {
  const tabelas: Record<string, Linha[]> = { contas_ativas: [], ai_accounts: [], agents: [], registro_tarefas: [], atlas_auditoria: [], colab_jobs: [], ...structuredClone(inicial) };
  const chamadas: { fn: string; corpo: unknown }[] = [];
  const falarCom: { agent: string; text: string }[] = [];
  let n = 0;
  const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
  const t = (nome: string) => (tabelas[nome] ??= []);
  return {
    tabelas,
    chamadas,
    falarCom,
    async ler(tabela, consulta = "") {
      return t(tabela).filter((l) => casa(l, consulta)).map((l) => ({ ...l })) as never;
    },
    async inserir(tabela, linha) {
      const nova = { id: id(), atualizado_em: agora().toISOString(), ...linha };
      t(tabela).push(nova);
      return { ...nova } as never;
    },
    async atualizar(tabela, filtro, mudanca) {
      const alvo = t(tabela).filter((l) => casa(l, filtro));
      for (const l of alvo) Object.assign(l, mudanca);
      return alvo.map((l) => ({ ...l })) as never;
    },
    async rpc(fn, corpo) {
      chamadas.push({ fn, corpo });
      const p = (corpo as { p?: Linha } | undefined)?.p ?? {};
      if (fn === "trocar_conta") {
        const l = t("contas_ativas").find((x) => x["camada"] === p["camada"] && x["provider"] === p["provider"]);
        if (!l) throw new Error("camada_nao_encontrada");
        Object.assign(l, { conta_ativa: p["conta_ativa"], grupo_ativo: p["grupo_ativo"] ?? null, motivo: p["motivo"], trocada_por: p["trocada_por"] });
        t("atlas_auditoria").push({ id: id(), quando: agora().toISOString(), ator: "atlas", acao: "troca_de_conta", alvo: `${p["camada"]}/${p["provider"]}`, registros: 0, projetos: [], detalhes: p });
        return { ok: true } as never;
      }
      if (fn === "talk_to_agent") {
        falarCom.push({ agent: String(p["agent"]), text: String(p["text"]) });
        return { command_id: id() } as never;
      }
      if (fn === "atlas_limpar_finalizadas") {
        const fin = t("registro_tarefas").filter((r) => r["estado"] === "finalizada");
        tabelas["registro_tarefas"] = t("registro_tarefas").filter((r) => r["estado"] !== "finalizada");
        t("atlas_auditoria").push({ id: id(), quando: agora().toISOString(), ator: "atlas", acao: "limpeza_diaria", alvo: "registro_tarefas", registros: fin.length, projetos: [...new Set(fin.map((r) => r["projeto"]))], detalhes: {} });
        return { excluidas: fin.length } as never;
      }
      throw new Error(`rpc desconhecida no banco falso: ${fn}`);
    },
  };
}
