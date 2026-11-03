// Adicionar conta pelo Atlas (ordem do Gabriel, 03/11/2026: "uma seção específica no painel para isso, que use do Atlas para
// realizar esse processo"). Sem modelo: é código, como a troca de contas. O Gabriel escolhe o serviço do catálogo
// (`painel.contas_catalogo`) e cola a chave ou a senha no formulário; a painel-api grava no cofre (`painel.acessos`, Vault) e
// chama esta rotina. Aqui o Atlas: (1) resolve os nomes (label, rótulo do cofre, variável, llm_conta), (2) LÊ o segredo do cofre
// (ou, na falta, da variável de ambiente que ele mesmo tem) só para testar, (3) prova a conta com uma chamada real e barata,
// (4) registra: `ai_accounts`, cofre, conexão e `contas_ativas` (`painel.conta_registrar`), (5) audita. O segredo nunca vai
// ao resultado, à auditoria nem ao log; qualquer eco dele numa mensagem de erro é apagado antes de sair.
// `simulado: true` faz tudo menos gravar (inclusive a chamada de teste), para provar uma conta que já existe sem mexer nela.
import { z } from "zod";
import { chamar, type Banco } from "./banco.ts";
import { auditar } from "./registro-de-tarefas.ts";

export const PedidoDeConta = z.strictObject({
  servico: z.string().min(1).max(60).optional().describe("slug do serviço no catálogo (claude-api, chatgpt-web, colab-google...)"),
  nome: z.string().min(1).max(40).optional().describe("nome da conta: minúsculas, números e hífen (ex.: hermes)"),
  label: z.string().min(1).max(100).optional().describe("conta que já existe (testa de novo, sem informar serviço e nome)"),
  campos: z.record(z.string(), z.string().max(500)).optional().describe("campos do formulário do serviço (conta, login, credito_usd...); nunca o segredo"),
  por: z.string().max(80).optional(),
  notas: z.string().max(600).optional(),
  ativar: z.boolean().optional().describe("true = vira a conta ativa da camada mesmo havendo outra"),
  simulado: z.boolean().optional().describe("true = não grava nada; só lê, testa e diz o que gravaria"),
});
export type PedidoDeConta = z.infer<typeof PedidoDeConta>;

export const SCHEMA_DO_PEDIDO_DE_CONTA = {
  type: "object",
  properties: {
    servico: { type: "string", description: "slug do serviço no catálogo (claude-api, chatgpt-web, colab-google...)" },
    nome: { type: "string", description: "nome da conta: minúsculas, números e hífen (ex.: hermes)" },
    label: { type: "string", description: "conta que já existe (testa de novo, sem servico e nome)" },
    campos: { type: "object", additionalProperties: { type: "string" }, description: "campos do formulário (conta, login, credito_usd...). Nunca o segredo: ele já está no cofre." },
    por: { type: "string" },
    notas: { type: "string" },
    ativar: { type: "boolean", description: "true = vira a conta ativa da camada mesmo havendo outra" },
    simulado: { type: "boolean", description: "true = não grava nada; lê, testa e diz o que gravaria" },
  },
  additionalProperties: false,
} as const;

export interface Passo {
  passo: string;
  ok: boolean;
  detalhe: string;
  ms?: number;
}
export interface ResultadoDeConta {
  ok: boolean;
  simulado: boolean;
  label?: string;
  rotulo?: string;
  estado?: string;
  passos: Passo[];
  teste?: { feito: boolean; ok?: boolean; http?: number; ms?: number; fonte?: string; motivo?: string };
  registro?: Record<string, unknown>;
}

interface Nomes {
  servico: string;
  servico_nome: string;
  tipo: string;
  label: string;
  rotulo: string;
  nome: string;
  env_var: string | null;
  existe: boolean;
  estado_atual: string | null;
  base_url: string | null;
  teste: { url: string; auth: "x-api-key" | "bearer" | "x-goog-api-key"; headers?: Record<string, string> } | null;
  segredo_obrigatorio: boolean;
}

export interface DepsDeConta {
  banco: Banco;
  /** Variáveis de ambiente do Atlas (segundo lugar onde procura a chave: contas que já estão no ambiente do Fly). */
  env?: Record<string, string | undefined>;
  f?: typeof fetch;
  prazoMs?: number;
}

/** Apaga o segredo (e o que parece uma chave) de um texto antes de ele sair. */
export const limpar = (t: string, segredo?: string | null): string => {
  let s = t;
  if (segredo && segredo.length >= 6) s = s.split(segredo).join("***");
  return s.replace(/\b(sk-ant-[A-Za-z0-9_-]{6,}|sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g, "***");
};

/** Puro: o estado que a conta passa a ter depois do teste. Rede fora do ar não derruba conta que já estava ativa. */
export function decidirEstado(o: { atual: string | null; teste: { feito: boolean; ok?: boolean; http?: number }; temSegredo: boolean; segredoObrigatorio: boolean; semProvaAutomatica: boolean }): string {
  const { atual, teste } = o;
  if (teste.feito) {
    if (teste.ok) return "active";
    if (teste.http === undefined) return atual && atual !== "pending_login" ? atual : "pending_login"; // sem resposta: não prova nada contra a chave
    if (teste.http === 429) return "limit_reached";
    if (teste.http === 401 || teste.http === 403) return "pending_login"; // chave recusada: volta a esperar uma válida
    return atual ?? "pending_login";
  }
  // sem prova automática (login no navegador) ou sem segredo: quem estava ativa continua; a vaga nova espera o login
  if (atual && atual !== "pending_login") return atual;
  return "pending_login";
}

async function lerDoCofre(banco: Banco, rotulo: string): Promise<{ senha?: string; login?: string; existe: boolean }> {
  try {
    const r = await chamar<{ itens: { senha?: string; login?: string }[] }>(banco, "acesso_ler", { rotulo });
    const i = r.itens?.[0];
    return { existe: !!i, ...(i?.senha ? { senha: i.senha } : {}), ...(i?.login ? { login: i.login } : {}) };
  } catch (e) {
    if (e instanceof Error && /acesso_nao_encontrado|PT404|404/.test(e.message)) return { existe: false };
    throw e;
  }
}

function cabecalhos(t: NonNullable<Nomes["teste"]>, segredo: string): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/json", ...(t.headers ?? {}) };
  if (t.auth === "x-api-key") h["x-api-key"] = segredo;
  else if (t.auth === "x-goog-api-key") h["x-goog-api-key"] = segredo;
  else h["Authorization"] = `Bearer ${segredo}`;
  return h;
}

/** A chamada barata que prova a conta (GET de lista de modelos, /user, /v1/me...). */
export async function provarConta(t: NonNullable<Nomes["teste"]>, segredo: string, f: typeof fetch = fetch, prazoMs = 15_000): Promise<{ ok: boolean; http?: number; ms: number; motivo?: string }> {
  const ini = Date.now();
  try {
    const r = await f(t.url, { method: "GET", headers: cabecalhos(t, segredo), signal: AbortSignal.timeout(prazoMs) });
    const ms = Date.now() - ini;
    await r.arrayBuffer().catch(() => undefined);
    return { ok: r.status >= 200 && r.status < 300, http: r.status, ms, ...(r.ok ? {} : { motivo: `HTTP ${r.status}` }) };
  } catch (e) {
    return { ok: false, ms: Date.now() - ini, motivo: limpar(e instanceof Error ? e.message : "sem resposta", segredo).slice(0, 160) };
  }
}

/** O fluxo inteiro. Nunca lança por falha de uma etapa: devolve os passos com o que deu e o que não deu. */
export async function adicionarConta(deps: DepsDeConta, entrada: PedidoDeConta): Promise<ResultadoDeConta> {
  const pedido = PedidoDeConta.parse(entrada);
  const { banco } = deps;
  const simulado = pedido.simulado === true;
  const passos: Passo[] = [];
  const falhou = (passo: string, detalhe: string, extra: Partial<ResultadoDeConta> = {}): ResultadoDeConta => {
    passos.push({ passo, ok: false, detalhe });
    return { ok: false, simulado, passos, ...extra };
  };

  // 1. nomes (e catálogo)
  let n: Nomes;
  try {
    n = await chamar<Nomes>(banco, "conta_nomes", pedido.label ? { label: pedido.label } : { servico: pedido.servico, nome: pedido.nome });
    passos.push({ passo: "catalogo", ok: true, detalhe: `${n.servico_nome}: conta ${n.label}${n.existe ? " (já existe, será atualizada)" : " (nova)"}` });
  } catch (e) {
    return falhou("catalogo", limpar(e instanceof Error ? e.message : "falhou").replace(/^Supabase \d+ em \w+: /, "").slice(0, 300));
  }

  // 2. segredo: cofre, depois o ambiente do Atlas (só para testar; nunca vai ao resultado)
  let segredo: string | undefined;
  let fonte = "nenhuma";
  let loginDoCofre: string | undefined;
  try {
    const c = await lerDoCofre(banco, n.rotulo);
    loginDoCofre = c.login;
    if (c.senha) {
      segredo = c.senha;
      fonte = "cofre";
    }
  } catch (e) {
    return falhou("cofre", limpar(e instanceof Error ? e.message : "falhou").slice(0, 300), { label: n.label, rotulo: n.rotulo });
  }
  const doAmbiente = n.env_var ? deps.env?.[n.env_var]?.trim() : undefined;
  if (!segredo && doAmbiente) {
    segredo = doAmbiente;
    fonte = `ambiente:${n.env_var}`;
  }
  passos.push({
    passo: "cofre",
    ok: !!segredo || !n.segredo_obrigatorio || !n.teste,
    detalhe: segredo ? `segredo encontrado em ${fonte === "cofre" ? `painel.acessos (${n.rotulo})` : `variável ${n.env_var} do ambiente do Atlas`}; o valor não sai daqui` : n.teste ? `ainda sem chave no cofre (${n.rotulo}); cole pelo formulário` : `acesso ${n.rotulo}: login no navegador, sem prova automática`,
  });

  // 3. teste real e barato
  let teste: NonNullable<ResultadoDeConta["teste"]> = { feito: false };
  if (n.teste && segredo) {
    const r = await provarConta(n.teste, segredo, deps.f, deps.prazoMs);
    teste = { feito: true, ok: r.ok, ...(r.http !== undefined ? { http: r.http } : {}), ms: r.ms, fonte, ...(r.motivo ? { motivo: r.motivo } : {}) };
    passos.push({ passo: "teste", ok: r.ok, detalhe: r.ok ? `HTTP ${r.http} em ${r.ms} ms (${new URL(n.teste.url).host})` : `não passou: ${r.motivo ?? "sem resposta"}`, ms: r.ms });
  } else {
    teste = { feito: false, motivo: !n.teste ? "sem prova automática para este serviço (login no navegador)" : "sem chave para testar" };
    passos.push({ passo: "teste", ok: true, detalhe: `não feito: ${teste.motivo}` });
  }

  const estado = decidirEstado({ atual: n.estado_atual, teste, temSegredo: !!segredo, segredoObrigatorio: n.segredo_obrigatorio, semProvaAutomatica: !n.teste });
  const campos = { ...(pedido.campos ?? {}), ...(loginDoCofre && !pedido.campos?.["login"] ? { login: loginDoCofre } : {}) };
  delete (campos as Record<string, string>)["segredo"]; // o segredo nunca viaja por aqui

  // 4. registro
  if (simulado) {
    passos.push({ passo: "registro", ok: true, detalhe: `simulado: gravaria ${n.label} em ai_accounts como ${estado}, o cofre ${n.rotulo}${n.base_url ? ", a conexão" : ""} e contas_ativas` });
    return { ok: true, simulado, label: n.label, rotulo: n.rotulo, estado, passos, teste };
  }
  let registro: Record<string, unknown>;
  try {
    registro = await chamar<Record<string, unknown>>(banco, "conta_registrar", {
      servico: n.servico,
      nome: n.nome,
      estado,
      campos,
      por: pedido.por ?? "atlas",
      ...(pedido.notas ? { notas: pedido.notas } : {}),
      ...(pedido.ativar ? { ativar: true } : {}),
      ...(teste.feito ? { teste: { ok: teste.ok, http: teste.http ?? null, ms: teste.ms, fonte, ...(teste.motivo ? { motivo: teste.motivo } : {}) } } : { teste: { ok: null, motivo: teste.motivo } }),
    });
    passos.push({ passo: "registro", ok: true, detalhe: `${n.label} em ${estado}; conexão ${String(registro["conexao"])}; contas_ativas: ${String(registro["contas_ativas"])}` });
  } catch (e) {
    return falhou("registro", limpar(e instanceof Error ? e.message : "falhou", segredo).slice(0, 300), { label: n.label, rotulo: n.rotulo, teste });
  }

  // 5. auditoria (sem segredo)
  try {
    await auditar(banco, { acao: n.existe ? "conta_atualizada" : "conta_adicionada", alvo: n.label, registros: 1, detalhes: { servico: n.servico, estado, rotulo: n.rotulo, env_var: n.env_var, teste: { feito: teste.feito, ok: teste.ok ?? null, http: teste.http ?? null }, por: pedido.por ?? null } });
    passos.push({ passo: "auditoria", ok: true, detalhe: "registrado em atlas_auditoria" });
  } catch (e) {
    passos.push({ passo: "auditoria", ok: false, detalhe: limpar(e instanceof Error ? e.message : "falhou", segredo).slice(0, 200) });
  }
  return { ok: true, simulado, label: n.label, rotulo: n.rotulo, estado, passos, teste, registro };
}
