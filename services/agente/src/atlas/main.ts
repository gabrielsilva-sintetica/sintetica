// Ponto de entrada do Atlas (camada 1) no Fly `sintetica-atlas`: o agente do painel de sempre (mesma BASE, mesmas
// ferramentas, mesmo laço), sempre Claude Haiku 5.5 em esforço alto, na conta do Vega (`ANTHROPIC_API_KEY_VEGA`, do
// Fernando), servido por MCP aos agentes gerenciados (VEGA e Edwin). O Vega de produção (`dist/main.js`) segue igual.
import http from "node:http";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { carregarConfig } from "../config.ts";
import { criarClaude } from "../claude.ts";
import { criarLogger, registrarSegredo } from "../log.ts";
import { criarMemoria } from "../memoria.ts";
import { PainelApiHttp } from "../painel/client.ts";
import { ArmazemDeConversas } from "../threads.ts";
import type { Dependencias } from "../loop.ts";
import type { Conhecimento } from "../distilla/base.ts";
import { atenderMcp } from "./mcp.ts";
import { abrirConversaPeloSupabase } from "./rodar.ts";
import { bancoPeloSupabase } from "./banco.ts";
import { atenderRotinas, iniciarRotinas, type OpcoesDasRotinas } from "./rotinas.ts";

const config = carregarConfig();
const log = criarLogger(config.logLevel);
const token = process.env["ATLAS_MCP_TOKEN"] ?? "";
if (token.length < 32) throw new Error("ATLAS_MCP_TOKEN ausente ou curto");
if (!config.anthropicApiKeyVega) throw new Error("O Atlas roda na conta do Vega: ANTHROPIC_API_KEY_VEGA ausente");
if (!config.supabaseUrl || !config.supabaseKey) throw new Error("O Atlas abre a conversa de cada pedido pelo Supabase: A2A_SUPABASE_URL e A2A_SUPABASE_KEY");
for (const s of [config.anthropicApiKey, config.anthropicApiKeyVega, config.painelInternalKey, config.supabaseKey, token, config.geminiApiKey]) if (s) registrarSegredo(s);

const base = readFileSync(path.resolve(config.baseFile), "utf8");
const pasta = path.dirname(path.resolve(config.baseFile));
const arqD = path.join(pasta, "DISTILLA_BASE.txt");
const arqC = path.join(pasta, "DISTILLA_CONHECIMENTO.json");
const distilla = existsSync(arqD) && existsSync(arqC) ? { base: readFileSync(arqD, "utf8"), conhecimento: JSON.parse(readFileSync(arqC, "utf8")) as Conhecimento } : undefined;

// Duas contas, como no Vega: o Atlas (camada manager) na conta do Vega; a Distilla, se chamada, na conta atual.
const dep: Dependencias = {
  claude: criarClaude(config.anthropicApiKeyVega),
  claudeDistilla: criarClaude(config.anthropicApiKey),
  painelPara: (sessionId) => new PainelApiHttp({ baseUrl: config.painelApiUrl, internalKey: config.painelInternalKey, sessionId }),
  config,
  base,
  threads: new ArmazemDeConversas(),
  log,
  agora: () => new Date(),
  distilla,
  memoria: criarMemoria({ supabaseUrl: config.supabaseUrl, supabaseKey: config.supabaseKey, geminiApiKey: config.geminiApiKey }),
  // o uso do Atlas entra como `atlas:chat` / `atlas:delegation` (antes ficava `chat`, igual ao do Vega)
  rotulo: "atlas",
};
const abrir = abrirConversaPeloSupabase(config.supabaseUrl, config.supabaseKey);

// Rotinas em código (troca de contas e registro de tarefas, contrato 03/11): lê MDs e grava pedidos pela porta interna e pelo Supabase.
const painelRotinas = dep.painelPara("atlas-rotinas");
const rotinas: OpcoesDasRotinas = {
  banco: bancoPeloSupabase(config.supabaseUrl, config.supabaseKey),
  lerMd: async (caminho) => {
    const r = (await painelRotinas.ler("repo-md", { path: caminho }).catch(() => null)) as { content?: string; text?: string; body?: string } | null;
    return r?.content ?? r?.text ?? r?.body ?? null;
  },
  pedirVps: async (p) => (await painelRotinas.escrever("vps/pedir", { agente: "atlas", titulo: p.titulo, prompt: p.prompt, repo: "sintetica", ref: { tipo: "codigo", frente: p.frente } }, `atlas-troca:${p.frente}:${Date.now()}`)) as { id: string },
  log,
};
iniciarRotinas(rotinas);
// Adicionar conta (seção Contas do painel): o executor é código do Atlas; lê o segredo do cofre e, na falta, do ambiente deste processo.
const contas = { banco: rotinas.banco, env: process.env };

const porta = Number(process.env["PORT"] ?? 8080);
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://atlas");
  if (url.pathname === "/healthz") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return void res.end(JSON.stringify({ ok: true, servico: "atlas", modelo: "claude-haiku-5-5", esforco: "high" }));
  }
  if (url.pathname.startsWith("/rotinas/")) {
    atenderRotinas({ ...rotinas, token, contas: { env: process.env } }, req, res).catch(() => res.end());
    return;
  }
  if (url.pathname === "/mcp") {
    atenderMcp({ dep, abrir, token, log, contas }, req, res).catch((e: unknown) => {
      log.error("mcp_falhou", { motivo: e instanceof Error ? e.message.slice(0, 200) : "desconhecido" });
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    return;
  }
  res.writeHead(404);
  res.end();
});
// pedidos longos (fila da VPS, Distilla) passam de minutos: sem corte do lado do servidor
servidor.requestTimeout = 0;
servidor.headersTimeout = 60_000;
servidor.listen(porta, "0.0.0.0", () => log.info("atlas_no_ar", { porta, base_chars: base.length, distilla: distilla ? "carregado" : "ausente" }));

const encerrar = () => servidor.close(() => process.exit(0));
process.on("SIGTERM", encerrar);
process.on("SIGINT", encerrar);
