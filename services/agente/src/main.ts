// Ponto de entrada do serviço do agente. Lê a configuração do ambiente (a chave nunca é impressa), carrega a BASE
// gerada pelo `base:build` e sobe o servidor HTTP/SSE.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { criarClaude } from "./claude.ts";
import { carregarConfig } from "./config.ts";
import { criarLogger, registrarSegredo } from "./log.ts";
import { montarServidor } from "./wiring.ts";

const arquivoDeAmbiente = process.env["AGENTE_ENV_FILE"];
if (arquivoDeAmbiente) process.loadEnvFile(arquivoDeAmbiente); // só desenvolvimento; produção usa fly secrets

const config = carregarConfig();
registrarSegredo(config.anthropicApiKey);
registrarSegredo(config.painelInternalKey);
const log = criarLogger(config.logLevel);

const base = readFileSync(path.resolve(config.baseFile), "utf8");
const baseSha = createHash("sha256").update(base).digest("hex").slice(0, 12);

const servidor = montarServidor({ config, base, claude: criarClaude(config.anthropicApiKey), log });
servidor.listen(config.port, "0.0.0.0", () => {
  log.info("agente_no_ar", { porta: config.port, base_chars: base.length, base_sha: baseSha, teto_usd: config.costCeilingUsd, cache_ttl: config.cacheTtl });
});

function encerrar(): void {
  log.info("encerrando");
  servidor.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 25_000).unref();
}
process.on("SIGTERM", encerrar);
process.on("SIGINT", encerrar);
