// Banco em memória para testar as rotinas do Atlas sem Supabase: implementa, com a mesma forma de entrada e saída, as funções
// da migration 20261103000000 e as da frota que as rotinas chamam (conta_ativa_ler, list_accounts, list_fleet, list_colab_jobs,
// trocar_conta, talk_to_agent, registro_tarefa_*, registro_tarefas_listar, atlas_auditar, atlas_limpar_finalizadas).
import type { Banco } from "../../src/atlas/banco.ts";

type Linha = Record<string, unknown>;

export interface BancoFalso extends Banco {
  tabelas: Record<string, Linha[]>;
  chamadas: { fn: string; p: Linha }[];
  falarCom: { agent: string; text: string }[];
  /** Simula o bot confirmando um comando (a2a ack). */
  confirmarComando(commandId: string, resultado?: Linha, status?: string): void;
}

export function criarBancoFalso(inicial: Record<string, Linha[]> = {}, agora: () => Date = () => new Date()): BancoFalso {
  const tabelas: Record<string, Linha[]> = { contas_ativas: [], ai_accounts: [], agents: [], registro_tarefas: [], atlas_auditoria: [], colab_jobs: [], commands: [], acessos: [], notificacoes: [], ...structuredClone(inicial) };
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
    confirmarComando(commandId, resultado, status = "done") {
      const c = t("commands").find((x) => x["id"] === commandId);
      if (!c) throw new Error(`comando_nao_encontrado: ${commandId}`);
      Object.assign(c, { status, acked_at: agora().toISOString(), result: resultado ?? null });
    },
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
        case "talk_to_agent": {
          falarCom.push({ agent: String(p["agent"]), text: String(p["text"]) });
          const cid = id();
          t("commands").push({ id: cid, agente: p["agent"], status: "pending", created_at: agora().toISOString(), acked_at: null, result: null });
          return ok({ command_id: cid });
        }
        case "atlas_auditoria_listar":
          return ok(t("atlas_auditoria").filter((a) => (!p["alvo"] || a["alvo"] === p["alvo"]) && (!p["acao_prefixo"] || String(a["acao"]).startsWith(String(p["acao_prefixo"]))) && (!p["acao"] || a["acao"] === p["acao"])).sort((a, b) => String(b["quando"]).localeCompare(String(a["quando"]))));
        case "atlas_comandos_estado": {
          const ids = (p["ids"] as string[]) ?? [];
          return ok(t("commands").filter((c) => ids.includes(String(c["id"]))).map((c) => ({ id: c["id"], agente: c["agente"], estado: c["status"], confirmado_em: c["acked_at"], resultado: c["result"] })));
        }
        case "acesso_rotulos":
          return ok(t("acessos").filter((a) => !p["prefixo"] || String(a["rotulo"]).startsWith(String(p["prefixo"]))).map((a) => ({ rotulo: a["rotulo"], servico: a["servico"], atualizado_em: a["atualizado_em"] })));
        case "set_account_state": {
          // como no PostgREST real: argumentos nomeados no corpo, sem o envelope { p }
          const args = (corpo ?? {}) as Linha;
          if (args["p"]) throw new Error("Could not find the function painel.set_account_state(p) in the schema cache");
          const c = t("ai_accounts").find((a) => a["label"] === args["p_label"]);
          if (!c) throw new Error("conta_nao_encontrada");
          c["state"] = args["p_state"];
          return ok(null);
        }
        case "notificacao_criar": {
          const existente = p["chave"] ? t("notificacoes").find((n) => n["chave"] === p["chave"] && n["estado"] !== "resolvida") : undefined;
          if (existente) {
            Object.assign(existente, { titulo: p["titulo"], corpo: p["corpo"] ?? existente["corpo"], ocorrencias: Number(existente["ocorrencias"]) + 1 });
            return ok({ ...existente, repetida: true });
          }
          const nova = { id: id(), estado: "aberta", ocorrencias: 1, ...p };
          t("notificacoes").push(nova);
          return ok({ ...nova, repetida: false });
        }
        case "notificacao_resolver_chave": {
          const abertas = t("notificacoes").filter((n) => n["chave"] === p["chave"] && n["estado"] !== "resolvida");
          for (const n of abertas) n["estado"] = "resolvida";
          return ok({ resolvidas: abertas.length });
        }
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
