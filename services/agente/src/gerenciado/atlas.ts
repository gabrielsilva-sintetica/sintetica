// Atlas, a camada 1 (porte do `agentes/camadas-piloto/atlas.mjs`, testado em 02/11): atende a ferramenta customizada
// `pedir_a_camada_1` do VEGA gerenciado. Claude Haiku 5.5 em esforço alto na conta do Vega; lê o repositório pela CLI do
// Cursor da VPS (`agent -p --mode ask`, conta cursor-2) e o banco por consultas nomeadas (psql da VPS). Delegações não
// gravam nada (como no piloto): voltam como o pedido que seria enfileirado.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import type Anthropic from "@anthropic-ai/sdk";
import type { ClaudePort } from "../claude.ts";

export const MODELO_DO_ATLAS = "claude-haiku-5-5";

const SISTEMA = `Você é o Atlas, a camada 1 da Sintetica: a infraestrutura que carrega o céu onde o VEGA trabalha.
O VEGA (camada 2) não lê repositório, não consulta banco e não roteia: ele te manda um pedido estruturado e você resolve.

Como você trabalha:
- Repositório só pela ferramenta ler_repositorio (CLI do Cursor na VPS). Nunca invente conteúdo de arquivo.
- Dados do painel só pela ferramenta consultar_painel, com as consultas nomeadas que ela aceita.
- Quando o pedido é trabalho de outro agente, escolha o agente com escolher_agente:
  Edwin = gravações, transcrição e efeitos em cascata no CRM e nas tarefas;
  Spider = auditoria, custos e consertos de código feitos na VPS;
  Distilla = criação de componentes e telas do painel e dos ambientes criativos;
  Vega Retro = atualização e avisos do próprio painel;
  frota (Grok e Workers gratuitos) = redigir, pesquisar, resumir e montar em volume;
  Atlas (você) = leituras e consultas que você mesmo resolve.
- Nunca afirme o que não viu numa ferramenta. Se a ferramenta falhar, diga que falhou e o erro.
- Termine sempre com responder_ao_vega, entregando o exato: valores, caminhos e ponteiros, sem enfeite.`;

const FERRAMENTAS: Anthropic.Tool[] = [
  {
    name: "ler_repositorio",
    description: "Lê o repositório pela CLI do Cursor (modo pergunta, sem editar). Use para qualquer pergunta sobre arquivos, código ou documentos do repositório.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        repositorio: { type: "string", enum: ["sintetica"] },
        pergunta: { type: "string", description: "O que ler e o que devolver, em uma ou duas frases." },
      },
      required: ["repositorio", "pergunta"],
    },
  },
  {
    name: "consultar_painel",
    description: "Consulta somente leitura ao banco do painel por consultas nomeadas.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        consulta: { type: "string", enum: ["comandos_pendentes_por_bot", "agentes_por_camada", "pedidos_vps_recentes", "usuarios_do_painel"] },
      },
      required: ["consulta"],
    },
  },
  {
    name: "escolher_agente",
    description: "Registra para qual agente o pedido vai e monta o pedido que seria enfileirado para ele (piloto: não grava).",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        agente: { type: "string", enum: ["edwin", "spider", "distilla", "vega-retro", "frota", "atlas"] },
        motivo: { type: "string" },
        pedido_para_o_agente: { type: "string" },
      },
      required: ["agente", "motivo", "pedido_para_o_agente"],
    },
  },
  {
    name: "responder_ao_vega",
    description: "Entrega a resposta final ao VEGA. Chame uma vez, no fim.",
    strict: true,
    cache_control: { type: "ephemeral" },
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        status: { type: "string", enum: ["feito", "enfileiraria", "precisa_confirmacao", "erro"] },
        agente_escolhido: { type: "string" },
        por_que: { type: "string" },
        resultado: { type: "string" },
        ponteiros: { type: "array", items: { type: "string" } },
      },
      required: ["status", "agente_escolhido", "por_que", "resultado", "ponteiros"],
    },
  },
];

const CONSULTAS: Record<string, string> = {
  comandos_pendentes_por_bot: `select a.slug, count(*) filter (where c.status = 'pending') pendentes, to_char(max(c.acked_at) at time zone 'America/Sao_Paulo','DD/MM HH24:MI') ultimo_ack
    from painel.commands c join painel.agents a on a.id = c.target_agent_id
    group by a.slug having count(*) filter (where c.status = 'pending') > 0 order by 2 desc limit 12`,
  agentes_por_camada: `select coalesce(camada,'sem camada') camada, status, count(*) from painel.agents where retired_at is null group by 1,2 order by 1,2`,
  pedidos_vps_recentes: `select left(titulo,60), estado, modelo, to_char(criado_em at time zone 'America/Sao_Paulo','DD/MM HH24:MI') from painel.vps_pedidos order by criado_em desc limit 6`,
  usuarios_do_painel: `select username, role, titulo from painel.panel_users order by created_at`,
};

interface Saida {
  erro?: string;
  [k: string]: unknown;
}

function rodar(cmd: string, args: string[], opcoes: { cwd?: string; env: NodeJS.ProcessEnv; limiteMs: number }): Promise<{ codigo: number | null; out: string; err: string }> {
  return new Promise((resolve) => {
    const filho = spawn(cmd, args, { cwd: opcoes.cwd, env: opcoes.env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    const limite = setTimeout(() => filho.kill("SIGKILL"), opcoes.limiteMs);
    filho.stdout.on("data", (d: Buffer) => (out += d.toString()));
    filho.stderr.on("data", (d: Buffer) => (err += d.toString()));
    filho.on("error", (e) => {
      clearTimeout(limite);
      resolve({ codigo: -1, out, err: err || e.message });
    });
    filho.on("close", (codigo) => {
      clearTimeout(limite);
      resolve({ codigo, out, err });
    });
  });
}

async function consultarPainel(consulta: string): Promise<Saida> {
  const sql = CONSULTAS[consulta];
  if (!sql) return { erro: `consulta desconhecida: ${consulta}` };
  const direta = path.join(os.homedir(), ".sintetica/vps-db-direta.env");
  const script = `${existsSync(direta) ? `set -a; . ${direta}; set +a; ` : ""}psql "$PAINEL_DATABASE_URL" -X -A -F ' | ' -c "$SQL"`;
  const r = await rodar("bash", ["-c", script], { env: { ...process.env, SQL: sql }, limiteMs: 30_000 });
  return r.codigo === 0 ? { linhas: r.out.trim() } : { erro: (r.err || "psql falhou").slice(0, 400) };
}

async function lerRepositorio(repositorio: string, pergunta: string): Promise<Saida> {
  const t0 = Date.now();
  const cli = path.join(os.homedir(), ".local/bin/agent");
  if (!existsSync(cli)) return { erro: "CLI do Cursor ausente nesta máquina (o Atlas lê o repositório só na VPS)." };
  const env = { ...process.env };
  delete env["CURSOR_AUTH_TOKEN"];
  if (process.env["CURSOR_API_KEY_SINTETICA"]) env["CURSOR_API_KEY"] = process.env["CURSOR_API_KEY_SINTETICA"];
  const cwd = `/srv/sintetica/${repositorio}`;
  const r = await rodar(cli, ["-p", "--trust", "--output-format", "json", "--mode", "ask", "--model", "composer-2.5-fast", pergunta], {
    cwd: existsSync(cwd) ? cwd : process.cwd(),
    env,
    limiteMs: 180_000,
  });
  const segundos = (Date.now() - t0) / 1000;
  try {
    const j = JSON.parse(r.out.trim().split("\n").pop() ?? "") as { is_error?: boolean; result?: unknown };
    return j.is_error
      ? { erro: String(j.result).slice(0, 600), segundos }
      : { resposta: String(j.result).slice(0, 6000), segundos, via: "CLI do Cursor (cursor-2, composer-2.5-fast)" };
  } catch {
    return { erro: (r.err || r.out || "sem saída").slice(-600), segundos };
  }
}

export interface PassoDoAtlas {
  ferramenta: string;
  ok: boolean;
  segundos?: number | undefined;
}

export interface ResultadoDoAtlas {
  resposta: Record<string, unknown>;
  passos: PassoDoAtlas[];
  segundos: number;
}

/** Resolve um pedido estruturado do VEGA. `aoChamar` recebe cada resposta do modelo (para registrar o custo). */
export async function atlas(
  claude: ClaudePort,
  pedido: unknown,
  aoChamar: (m: Anthropic.Message) => Promise<void>,
  signal?: AbortSignal,
): Promise<ResultadoDoAtlas> {
  const t0 = Date.now();
  const mensagens: Anthropic.MessageParam[] = [{ role: "user", content: `Pedido do VEGA (camada 2):\n${JSON.stringify(pedido, null, 2)}` }];
  const passos: PassoDoAtlas[] = [];
  for (let volta = 0; volta < 8; volta++) {
    const { message: r } = await claude.complete(
      {
        model: MODELO_DO_ATLAS,
        max_tokens: 8000,
        output_config: { effort: "high" },
        system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
        tools: FERRAMENTAS,
        messages: mensagens,
      },
      undefined,
      signal,
    );
    await aoChamar(r);
    mensagens.push({ role: "assistant", content: r.content });
    const chamadas = r.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
    const final = chamadas.find((b) => b.name === "responder_ao_vega");
    if (final || r.stop_reason !== "tool_use") {
      const textoFinal = r.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
      const resposta = (final?.input as Record<string, unknown> | undefined) ?? { status: "erro", resultado: textoFinal || `parou: ${r.stop_reason}` };
      return { resposta, passos, segundos: (Date.now() - t0) / 1000 };
    }
    const resultados: Anthropic.ToolResultBlockParam[] = [];
    for (const c of chamadas) {
      const e = c.input as Record<string, string>;
      let saida: Saida;
      if (c.name === "ler_repositorio") saida = await lerRepositorio(e["repositorio"] ?? "sintetica", e["pergunta"] ?? "");
      else if (c.name === "consultar_painel") saida = await consultarPainel(e["consulta"] ?? "");
      else if (c.name === "escolher_agente") saida = { registrado: true, piloto: "nada foi enfileirado", ...e };
      else saida = { erro: `ferramenta desconhecida: ${c.name}` };
      passos.push({ ferramenta: c.name, ok: !saida.erro, segundos: typeof saida["segundos"] === "number" ? (saida["segundos"] as number) : undefined });
      resultados.push({ type: "tool_result", tool_use_id: c.id, content: JSON.stringify(saida), ...(saida.erro ? { is_error: true } : {}) });
    }
    mensagens.push({ role: "user", content: resultados });
  }
  return { resposta: { status: "erro", resultado: "passou de 8 voltas" }, passos, segundos: (Date.now() - t0) / 1000 };
}
