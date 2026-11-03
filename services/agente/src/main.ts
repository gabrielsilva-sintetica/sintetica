// Ponto de entrada do serviço do agente. Lê a configuração do ambiente (a chave nunca é impressa), carrega a BASE
// gerada pelo `base:build` e sobe o servidor HTTP/SSE.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { digitalDoPrefixo, RenovadorDeCache } from "./cache.ts";
import { blocosDeSistema, LAYERS } from "./camadas.ts";
import { prefixoDoDistilla } from "./distilla/laco.ts";
import { FERRAMENTAS } from "./loop.ts";
import { criarClaude } from "./claude.ts";
import { criarMemoria } from "./memoria.ts";
import { carregarConfig } from "./config.ts";
import { criarLogger, registrarSegredo } from "./log.ts";
import { montarServidor } from "./wiring.ts";
import Anthropic from "@anthropic-ai/sdk";
import { carregarAgentesGerenciados } from "./gerenciado/agentes.ts";
import { ArmazemDeSessoes } from "./gerenciado/sessoes.ts";
import type { Conhecimento } from "./distilla/base.ts";

const arquivoDeAmbiente = process.env["AGENTE_ENV_FILE"];
if (arquivoDeAmbiente) process.loadEnvFile(arquivoDeAmbiente); // só desenvolvimento; produção usa fly secrets

const config = carregarConfig();
registrarSegredo(config.anthropicApiKey);
if (config.anthropicApiKeyVega) registrarSegredo(config.anthropicApiKeyVega);
registrarSegredo(config.painelInternalKey);
const log = criarLogger(config.logLevel);

const base = readFileSync(path.resolve(config.baseFile), "utf8");
const baseSha = createHash("sha256").update(base).digest("hex").slice(0, 12);

// D3: o Distilla (subagente de front-end) carrega a BASE dele e o índice ao lado da BASE do Vega. Sem eles, o Vega sobe igual.
const pastaDaBase = path.dirname(path.resolve(config.baseFile));
const arqBaseD = path.join(pastaDaBase, "DISTILLA_BASE.txt");
const arqConhecimento = path.join(pastaDaBase, "DISTILLA_CONHECIMENTO.json");
const distilla =
  existsSync(arqBaseD) && existsSync(arqConhecimento)
    ? { base: readFileSync(arqBaseD, "utf8"), conhecimento: JSON.parse(readFileSync(arqConhecimento, "utf8")) as Conhecimento }
    : undefined;

// Duas contas de API (01/11): o Vega usa a conta nova (`ANTHROPIC_API_KEY_VEGA`) e a Distilla fica na conta atual
// (`ANTHROPIC_API_KEY`). O cache de prompt não passa de uma conta para outra, então cada conta tem o seu renovador.
// Sem a variável nova, tudo roda numa conta só, como antes.
const claudeAtual = criarClaude(config.anthropicApiKey);
const duasContas = Boolean(config.anthropicApiKeyVega);
const claude = config.anthropicApiKeyVega ? criarClaude(config.anthropicApiKeyVega) : claudeAtual;
// Renovar só faz sentido com TTL de 1 h (com 5 min seria uma chamada a cada 4 minutos).
// O estado das renovações fica no volume (/work no Fly): depois de um deploy, a renovação continua de onde parou.
const pastaDeEstado = process.env["AGENTE_ESTADO_DIR"] ?? (existsSync("/work") ? "/work" : undefined);
const novoRenovador = (c: typeof claude, arquivo: string) =>
  new RenovadorDeCache({ claude: c, log, arquivoDeEstado: pastaDeEstado ? path.join(pastaDeEstado, arquivo) : undefined });
const renovador = config.cacheTtl === "1h" ? novoRenovador(claude, "cache-do-vega.json") : undefined;
const renovadorDistilla = config.cacheTtl === "1h" && duasContas ? novoRenovador(claudeAtual, "cache-do-distilla.json") : undefined;
// Retoma a BASE do Vega e a do Distilla se o prefixo é o mesmo de antes do reinício (a BASE é congelada e versionada).
renovador?.retomar("vega-manager", { model: LAYERS.manager.model, system: blocosDeSistema(base, "manager", config.cacheTtl), tools: FERRAMENTAS });
if (distilla) (renovadorDistilla ?? renovador)?.retomar("distilla", prefixoDoDistilla(distilla.base, config.cacheTtl));
// Memória por projeto: Supabase (painel.memoria) + embeddings do Gemini (gratuito). Sem Supabase, as ferramentas avisam.
const memoria =
  config.supabaseUrl && config.supabaseKey
    ? criarMemoria({ supabaseUrl: config.supabaseUrl, supabaseKey: config.supabaseKey, geminiApiKey: config.geminiApiKey })
    : undefined;
if (config.supabaseKey) registrarSegredo(config.supabaseKey);
if (config.geminiApiKey) registrarSegredo(config.geminiApiKey);
if (config.githubTokenDistilla) registrarSegredo(config.githubTokenDistilla);
// Agentes gerenciados da Claude Platform (seletor do chat): só na conta do Vega; o Atlas eles chamam por MCP.
const agentesGerenciados = carregarAgentesGerenciados();
const gerenciado = config.anthropicApiKeyVega
  ? {
      cliente: new Anthropic({ apiKey: config.anthropicApiKeyVega, maxRetries: 2 }),
      agentes: agentesGerenciados,
      sessoes: new ArmazemDeSessoes(pastaDeEstado ? path.join(pastaDeEstado, "sessoes-gerenciadas.json") : undefined),
      tetoDaSessaoUsd: config.tetoGerenciadoUsd,
      githubToken: config.githubTokenDistilla,
    }
  : undefined;
const servidor = montarServidor({ config, base, claude, claudeDistilla: duasContas ? claudeAtual : undefined, log, distilla, renovador, renovadorDistilla, memoria, gerenciado });
servidor.listen(config.port, "0.0.0.0", () => {
  log.info("agente_no_ar", {
    porta: config.port,
    base_chars: base.length,
    base_sha: baseSha,
    // digital das ferramentas do prefixo (sem as adiadas): mudou entre dois boots = a próxima conversa grava a BASE de novo
    ferramentas_sha: digitalDoPrefixo({ model: "", system: [], tools: FERRAMENTAS }),
    teto_usd: config.costCeilingUsd,
    cache_ttl: config.cacheTtl,
    gerenciados: gerenciado ? [...agentesGerenciados.keys()] : "sem conta do Vega",
    contas_de_api: duasContas ? { vega: "nova", distilla: "atual" } : { vega: "atual", distilla: "atual" },
    distilla: distilla ? { base_chars: distilla.base.length, pedacos: distilla.conhecimento.pedacos.length } : "ausente",
  });
});

function encerrar(): void {
  log.info("encerrando");
  renovador?.parar();
  renovadorDistilla?.parar();
  servidor.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 25_000).unref();
}
process.on("SIGTERM", encerrar);
process.on("SIGINT", encerrar);
