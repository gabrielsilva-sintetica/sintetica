// Banco em memória para testar as rotinas do Atlas sem Supabase: implementa, com a mesma forma de entrada e saída, as funções
// da migration 20261103000000 e as da frota que as rotinas chamam (conta_ativa_ler, list_accounts, list_fleet, list_colab_jobs,
// trocar_conta, talk_to_agent, registro_tarefa_*, registro_tarefas_listar, atlas_auditar, atlas_limpar_finalizadas).
import type { Banco } from "../../src/atlas/banco.ts";

type Linha = Record<string, unknown>;

export interface BancoFalso extends Banco {
  tabelas: Record<string, Linha[]>;
  chamadas: { fn: string; p: Linha }[];
  falarCom: { agent: string; text: string }[];
}

export function criarBancoFalso(inicial: Record<string, Linha[]> = {}, agora: () => Date = () => new Date()): BancoFalso {
  const tabelas: Record<string, Linha[]> = { contas_ativas: [], ai_accounts: [], agents: [], registro_tarefas: [], atlas_auditoria: [], colab_jobs: [], ...structuredClone(inicial) };
  const chamadas: { fn: string; p: Linha }[] = [];
  const falarCom: { agent: string; text: string }[] = [];
  let n = 0;
  const id = () => `id-${++n}`;
  const t = (nome: string) => (tabelas[nome] ??= []);
  const registro = (i: string) => {
    const r = t("registro_tarefas").find((x) => x["id"] === i);
    if (!r) throw new Error(`registro_nao_encontrado: ${i}`);
    return r;
  };
  const auditar = (a: Linha) => t("atlas_auditoria").push({ id: id(), quando: agora().toISOString(), ator: "atlas", registros: 0, projetos: [], detalhes: {}, ...a });
  return {
    tabelas,
    chamadas,
    falarCom,
    async rpc<T>(fn: string, corpo?: unknown): Promise<T> {
      const p = ((corpo as { p?: Linha } | undefined)?.p ?? {}) as Linha;
      chamadas.push({ fn, p });
      const ok = (v: unknown) => structuredClone(v) as T;
      switch (fn) {
        case "conta_ativa_ler": {
          const lista = t("contas_ativas").filter((c) => (!p["camada"] || c["camada"] === p["camada"]) && (!p["provider"] || c["provider"] === p["provider"]));
          return ok(lista.map((c) => ({ ...c, state: t("ai_accounts").find((a) => a["label"] === c["conta_ativa"])?.["state"] })));
        }
        case "list_accounts":
          return ok(t("ai_accounts"));
        case "list_fleet":
          return ok({ items: t("agents") });
        case "list_colab_jobs": {
          const estados = p["state"] as string[];
          return ok({ items: t("colab_jobs").filter((j) => estados.includes(String(j["state"]))) });
        }
        case "trocar_conta": {
          const l = t("contas_ativas").find((x) => x["camada"] === p["camada"] && x["provider"] === p["provider"]);
          if (!l) throw new Error("camada_nao_encontrada");
          const antiga = t("ai_accounts").find((a) => a["label"] === l["conta_ativa"]);
          if (antiga) antiga["state"] = "limit_reached";
          Object.assign(l, { conta_ativa: p["conta_ativa"], grupo_ativo: p["grupo_ativo"] ?? null, motivo: p["motivo"], trocada_por: p["por"] });
          auditar({ acao: "troca_de_conta", alvo: `${p["camada"]}/${p["provider"]}`, registros: 1, detalhes: { de: antiga?.["label"], para: p["conta_ativa"] } });
          return ok({ atual: { conta_ativa: p["conta_ativa"] } });
        }
        case "talk_to_agent":
          falarCom.push({ agent: String(p["agent"]), text: String(p["text"]) });
          return ok({ command_id: id() });
        case "registro_tarefa_gravar": {
          const existente = p["id"] ? t("registro_tarefas").find((x) => x["id"] === p["id"]) : undefined;
          const { id: _i, metadata, ...resto } = p;
          if (existente) {
            Object.assign(existente, resto, metadata ? { metadata: { ...(existente["metadata"] as Linha | undefined), ...(metadata as Linha) } } : {}, { atualizado_em: agora().toISOString() });
            return ok(existente);
          }
          const nova = { id: String(p["id"] ?? id()), estado: "em_andamento", worker_links: [], metadata: metadata ?? {}, criado_em: agora().toISOString(), atualizado_em: agora().toISOString(), ...resto };
          t("registro_tarefas").push(nova);
          return ok(nova);
        }
        case "registro_tarefa_estado": {
          const r = registro(String(p["id"]));
          Object.assign(r, { estado: p["estado"], ultimo_ponto: p["ultimo_ponto"] ?? r["ultimo_ponto"], finalizada_em: p["estado"] === "finalizada" ? agora().toISOString() : null });
          return ok(r);
        }
        case "registro_tarefa_worker_link": {
          const r = registro(String(p["id"]));
          const { id: _i, agente_slug: _a, ...link } = p;
          r["worker_links"] = [...((r["worker_links"] as Linha[]) ?? []).filter((w) => w["url"] !== p["url"]), link];
          return ok(r);
        }
        case "registro_tarefas_listar":
          return ok(t("registro_tarefas").filter((r) => (!p["estado"] || r["estado"] === p["estado"]) && (!p["conta_label"] || r["conta_label"] === p["conta_label"]) && (!p["projeto"] || r["projeto"] === p["projeto"])));
        case "atlas_auditar":
          auditar(p);
          return ok({ id: n });
        case "atlas_limpar_finalizadas": {
          const fin = t("registro_tarefas").filter((r) => r["estado"] === "finalizada");
          tabelas["registro_tarefas"] = t("registro_tarefas").filter((r) => r["estado"] !== "finalizada");
          const projetos = [...new Set(fin.map((r) => String(r["projeto"])))];
          auditar({ acao: "limpeza_diaria", alvo: "painel.registro_tarefas", registros: fin.length, projetos });
          return ok({ registros: fin.length, projetos });
        }
        default:
          throw new Error(`função desconhecida no banco falso: ${fn}`);
      }
    },
  };
}
