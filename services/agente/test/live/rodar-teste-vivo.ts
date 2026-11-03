// Teste vivo CURTO (T6): 3 perguntas na mesma conversa, com a API real do Claude e o painel falso.
// Prova: (A4-3) na 2ª mensagem a BASE vem do cache (cache_read >= 90%); (A4-6) custo total <= US$ 1,00; a chave nunca aparece.
// Uso: npm run test:live   (gasta centavos; a chave vem de .env.local da raiz, carregada por caminho absoluto)
// A chave é lida do ambiente pelo SDK e NUNCA é impressa, gravada ou enviada em evento.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { montarBase } from "../../src/base-build.ts";
import type { LayerName } from "../../src/camadas.ts";
import { criarClaude } from "../../src/claude.ts";
import type { Config } from "../../src/config.ts";
import type { SseEvent, UsoEvento } from "../../src/events.ts";
import { executarTurno, type Dependencias } from "../../src/loop.ts";
import { logSilencioso, registrarSegredo } from "../../src/log.ts";
import { PainelApiHttp } from "../../src/painel/client.ts";
import { ArmazemDeConversas } from "../../src/threads.ts";
import { CHAVE_INTERNA_FALSA, iniciarPainelFalso } from "../support/painel-falso.ts";

const aqui = import.meta.dirname;
const RAIZ = path.resolve(aqui, "..", "..", "..", "..");
const ARQUIVO_ENV = process.env["AGENTE_LIVE_ENV_FILE"] ?? "C:\\dev\\Sintetica\\.env.local";
const LIMITE_TOTAL_USD = 1.0;
const TETO_DA_CONVERSA_USD = 0.9; // folga abaixo do limite do teste

process.loadEnvFile(ARQUIVO_ENV);
const chave = process.env["ANTHROPIC_API_KEY"];
if (!chave) {
  console.error("ANTHROPIC_API_KEY ausente no arquivo de ambiente informado.");
  process.exit(2);
}
registrarSegredo(chave);
console.log("Chave da API presente no ambiente: sim (valor não é impresso).");

const painel = await iniciarPainelFalso();
const base = montarBase(RAIZ);
const config: Config = {
  anthropicApiKey: chave,
  painelApiUrl: painel.url,
  painelInternalKey: CHAVE_INTERNA_FALSA,
  port: 0,
  costCeilingUsd: TETO_DA_CONVERSA_USD,
  tetoGerenciadoUsd: 1,
  maxToolRounds: 12,
  cacheTtl: "5m",
  baseFile: "(em memória)",
  reposPermitidos: ["gabrielsilva-sintetica/sintetica"],
  logLevel: "error",
};
const dep: Dependencias = {
  claude: criarClaude(chave),
  config,
  base: base.texto,
  threads: new ArmazemDeConversas(),
  log: logSilencioso,
  agora: () => new Date(),
  painelPara: (sessionId) => new PainelApiHttp({ baseUrl: painel.url, internalKey: CHAVE_INTERNA_FALSA, sessionId }),
};

const PERGUNTAS = [
  "Em duas frases: o que é o painel A2A e quais são as três camadas de modelos que você usa?",
  "Quais projetos existem no painel e quais tarefas estão abertas no projeto painel-a2a? Consulte as ferramentas.",
  "Peça ao scout para resumir os eventos recentes do projeto painel-a2a e me diga em uma frase o que está acontecendo.",
];

interface Linha {
  mensagem: number;
  layer: LayerName;
  model: string;
  entrada: number;
  escrita_cache: number;
  leitura_cache: number;
  saida: number;
  custo_usd: number;
}
const linhas: Linha[] = [];
const respostas: { pergunta: string; texto: string; ferramentas: string[]; parou: string }[] = [];
const todosOsEventos: SseEvent[] = [];
let falhou = false;

for (const [i, pergunta] of PERGUNTAS.entries()) {
  const eventos: SseEvent[] = [];
  const gasto = linhas.reduce((s, l) => s + l.custo_usd, 0);
  if (gasto >= LIMITE_TOTAL_USD - 0.05) {
    console.log(`Parando antes da pergunta ${i + 1}: gasto ${gasto.toFixed(4)} perto do limite do teste.`);
    falhou = true;
    break;
  }
  await executarTurno(dep, { threadId: "teste-vivo", sessionId: "sessao-teste-vivo", mode: "chat", message: { kind: "user_text", text: pergunta } }, (e) => eventos.push(e));
  todosOsEventos.push(...eventos);
  for (const e of eventos) {
    if (e.event !== "usage") continue;
    const u: UsoEvento = e.data;
    linhas.push({ mensagem: i + 1, layer: u.layer, model: u.model, entrada: u.input_tokens, escrita_cache: u.cache_creation_input_tokens, leitura_cache: u.cache_read_input_tokens, saida: u.output_tokens, custo_usd: u.cost_usd });
  }
  const erros = eventos.flatMap((e) => (e.event === "error" ? [`${e.data.code}: ${e.data.message}`] : []));
  const done = eventos.find((e) => e.event === "done");
  respostas.push({
    pergunta,
    texto: eventos.flatMap((e) => (e.event === "text_delta" ? [e.data.text] : [])).join(""),
    ferramentas: eventos.flatMap((e) => (e.event === "tool_call" ? [e.data.name] : [])),
    parou: done?.event === "done" ? done.data.stop_reason : "sem done",
  });
  if (erros.length) {
    console.log(`Pergunta ${i + 1} terminou com erro: ${erros.join(" | ")}`);
    falhou = true;
  }
}

console.log("\nmsg | camada  | modelo             | entrada | escrita_cache | leitura_cache | saida | US$");
for (const l of linhas) {
  console.log(`${l.mensagem}   | ${l.layer.padEnd(7)} | ${l.model.padEnd(18)} | ${String(l.entrada).padStart(7)} | ${String(l.escrita_cache).padStart(13)} | ${String(l.leitura_cache).padStart(13)} | ${String(l.saida).padStart(5)} | ${l.custo_usd.toFixed(4)}`);
}

// A4-3: primeira chamada do manager na 2ª mensagem lê >= 90% do prefixo que a 1ª mensagem escreveu.
const primeira = linhas.find((l) => l.mensagem === 1 && l.layer === "manager");
const segunda = linhas.find((l) => l.mensagem === 2 && l.layer === "manager");
let razao = 0;
if (primeira && segunda) {
  const prefixo = primeira.escrita_cache + primeira.leitura_cache;
  razao = prefixo > 0 ? segunda.leitura_cache / prefixo : 0;
  console.log(`\nA4-3: msg 1 escreveu ${primeira.escrita_cache} tokens de prefixo (BASE + PAPEL + ferramentas + pergunta); msg 2 leu ${segunda.leitura_cache} = ${(razao * 100).toFixed(1)}% -> ${razao >= 0.9 ? "OK" : "FALHOU"}`);
} else {
  console.log("\nA4-3: não foi possível medir (faltou chamada do manager na mensagem 1 ou 2).");
}
if (razao < 0.9) falhou = true;

const total = linhas.reduce((s, l) => s + l.custo_usd, 0);
console.log(`A4-6: custo total do teste vivo US$ ${total.toFixed(4)} (limite ${LIMITE_TOTAL_USD.toFixed(2)}) -> ${total <= LIMITE_TOTAL_USD ? "OK" : "FALHOU"}`);
if (total > LIMITE_TOTAL_USD) falhou = true;

// A chave nunca pode aparecer em nenhum evento nem na saída gravada.
const saidaGravada = JSON.stringify({ respostas, linhas });
const vazou = JSON.stringify(todosOsEventos).includes(chave) || saidaGravada.includes(chave);
console.log(`Chave ausente em eventos e na saída gravada: ${vazou ? "FALHOU" : "OK"}`);
if (vazou) falhou = true;

console.log("\nRespostas (resumo):");
for (const r of respostas) console.log(`- [${r.parou}] ferramentas: ${r.ferramentas.join(", ") || "(nenhuma)"} | ${r.texto.replace(/\s+/g, " ").slice(0, 220)}`);

if (!vazou) {
  writeFileSync(
    path.join(aqui, "resultado-ultimo.json"),
    JSON.stringify(
      { quando: new Date().toISOString(), base: { caracteres: base.caracteres, sha256: base.sha256.slice(0, 12) }, linhas, razao_cache_msg2: Number(razao.toFixed(4)), custo_total_usd: Number(total.toFixed(4)), respostas },
      null,
      2,
    ) + "\n",
    "utf8",
  );
}
await painel.fechar();
process.exit(falhou ? 1 : 0);
