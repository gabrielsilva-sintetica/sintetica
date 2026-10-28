// Mede o tamanho da BASE + PAPEL + ferramentas em tokens e valida o formato do pedido do manager SEM gastar
// (a contagem de tokens da API não é cobrada). Uso: npm run base:contar [-- --env <arquivo .env>]
// A chave vem do ambiente (ou do arquivo informado) e não é impressa.
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { montarBase } from "../src/base-build.ts";
import { blocosDeSistema, LAYERS } from "../src/camadas.ts";
import { ferramentasParaApi } from "../src/tools/catalog.ts";

const idx = process.argv.indexOf("--env");
const arquivoEnv = idx >= 0 ? process.argv[idx + 1] : process.env["AGENTE_LIVE_ENV_FILE"];
if (arquivoEnv) process.loadEnvFile(arquivoEnv);
if (!process.env["ANTHROPIC_API_KEY"]) {
  console.error("ANTHROPIC_API_KEY ausente (ambiente ou --env).");
  process.exit(2);
}

const raiz = path.resolve(import.meta.dirname, "..", "..", "..");
const base = montarBase(raiz);
const client = new Anthropic();
const tools = ferramentasParaApi();
const messages: Anthropic.MessageParam[] = [{ role: "user", content: "Olá" }];

for (const camada of ["manager", "worker", "scout"] as const) {
  const spec = LAYERS[camada];
  const comTools = camada === "manager";
  const r = await client.messages.countTokens({
    model: spec.model,
    system: blocosDeSistema(base.texto, camada, "5m"),
    messages,
    ...(comTools ? { tools } : {}),
  });
  console.log(`${camada.padEnd(7)} ${spec.model.padEnd(18)} prefixo+pergunta = ${r.input_tokens} tokens${comTools ? ` (inclui ${tools.length} ferramentas)` : ""}`);
}
console.log(`BASE: ${base.caracteres} caracteres, sha256 ${base.sha256.slice(0, 12)}…`);
