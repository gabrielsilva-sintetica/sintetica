// Apoio dos exemplos de QA de comportamento (exemplo-verificar-*.mjs): carrega a configuração, abre o navegador
// (Playwright) e faz o login opcional. Nada aqui é de um produto: rotas, seletores e textos vêm do JSON de configuração.
// Uso dos exemplos: [QA_SENHA=…] node exemplo-verificar-<assunto>.mjs <base-url> <config.json>
// Biblioteca: `playwright` do node_modules mais próximo, ou QA_PLAYWRIGHT=<caminho do index.mjs de um playwright/-core>.
// Chrome já instalado: QA_CHROME=<executável>. Doc 19 §4 (técnicas de QA que valeram).
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const [BASE, ARQ_CONFIG] = process.argv.slice(2);
if (!BASE || !ARQ_CONFIG) { console.error("uso: node exemplo-verificar-<assunto>.mjs <base-url> <config.json>"); process.exit(2); }
export const CFG = JSON.parse(readFileSync(ARQ_CONFIG, "utf8"));
export const DESKTOP = { width: 1440, height: 900 };
export const CELULAR = { width: 375, height: 812 };

const pw = await import(process.env.QA_PLAYWRIGHT ? pathToFileURL(process.env.QA_PLAYWRIGHT).href : "playwright");
export const motor = (nome = "chromium") => pw[nome].launch(nome === "chromium" && process.env.QA_CHROME ? { executablePath: process.env.QA_CHROME } : {});

const falhas = [];
export const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✖"} ${msg}`); if (!cond) falhas.push(msg); };
export const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
export const fim = () => { console.log(falhas.length ? `\n${falhas.length} falha(s)` : "\ntudo ok"); process.exit(falhas.length ? 1 : 0); };

// Login opcional: CFG.login = { url, campos: { "<seletor>": "<valor ou $VARIAVEL_DE_AMBIENTE>" }, enviar: "<seletor>" }.
export async function entrar(pagina) {
  if (!CFG.login) return;
  await pagina.goto(BASE + CFG.login.url);
  for (const [seletor, valor] of Object.entries(CFG.login.campos)) await pagina.fill(seletor, valor.startsWith("$") ? process.env[valor.slice(1)] ?? "" : valor);
  await Promise.all([pagina.waitForURL((u) => !u.pathname.startsWith(CFG.login.url)), pagina.click(CFG.login.enviar)]);
}
