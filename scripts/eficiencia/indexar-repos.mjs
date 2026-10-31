#!/usr/bin/env node
// Índice leve dos repositórios (31/10): grava em `painel.repo_arquivos` cada arquivo de um clone — caminho, tipo, tamanho,
// linhas, título (MD) e símbolos (funções, classes, rotas, tabelas, migrations) — para os agentes acharem "onde está" por
// SQL (`painel.repo_achar`, ~0 de custo) antes de pedir a leitura ao Cloud Cursor. Sem IA, sem dependências.
// Uso: node scripts/eficiencia/indexar-repos.mjs --dir /srv/sintetica/sintetica --repo gabrielsilva-sintetica/sintetica [--forcar]
// Credenciais: A2A_SUPABASE_URL e A2A_SUPABASE_KEY do ambiente (na VPS: ~/.sintetica/painel-prod.env).
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : undefined; };
const DIR = arg("dir");
const REPO = arg("repo");
const FORCAR = process.argv.includes("--forcar");
if (!DIR || !REPO) { console.error("uso: --dir <clone> --repo <dono/nome>"); process.exit(2); }
const URL = process.env.A2A_SUPABASE_URL?.replace(/\/+$/, "");
const CHAVE = process.env.A2A_SUPABASE_KEY;
if (!URL || !CHAVE) { console.error("faltam A2A_SUPABASE_URL e A2A_SUPABASE_KEY"); process.exit(2); }

async function rpc(fn, corpo) {
  const r = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, "Content-Profile": "painel", "Content-Type": "application/json" },
    body: JSON.stringify(corpo), signal: AbortSignal.timeout(60_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn}: HTTP ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

/** Símbolos por tipo de arquivo (regex simples, o bastante para achar onde está). Exportada para teste. */
export function simbolosDe(caminho, texto) {
  const ext = path.extname(caminho).toLowerCase();
  const s = new Set();
  const pegar = (re, g = 1) => { for (const m of texto.matchAll(re)) if (m[g]) s.add(m[g]); };
  if ([".ts", ".tsx", ".js", ".mjs", ".cjs", ".jsx"].includes(ext)) {
    pegar(/\b(?:export\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/g);
    pegar(/\b(?:export\s+)?(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)/g);
    pegar(/\bexport\s+(?:const|let|var|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g);
    pegar(/\bname:\s*"([a-z][a-z0-9_]{2,60})"/g); // ferramentas do Vega
    pegar(/["'`](\/v1\/[\w/{}:.-]+)["'`]/g); // rotas
  } else if (ext === ".rs") {
    pegar(/\b(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+([a-z_][\w]*)/g);
    pegar(/\b(?:pub\s+)?(?:struct|enum|trait)\s+([A-Z][\w]*)/g);
    pegar(/\.route\(\s*"([^"]+)"/g);
  } else if (ext === ".py") {
    pegar(/^\s*(?:async\s+)?def\s+([a-zA-Z_]\w*)/gm);
    pegar(/^\s*class\s+([A-Za-z_]\w*)/gm);
  } else if (ext === ".sql") {
    pegar(/create\s+(?:or\s+replace\s+)?function\s+([\w.]+)/gi);
    pegar(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w.]+)/gi);
    pegar(/create\s+(?:or\s+replace\s+)?view\s+([\w.]+)/gi);
  } else if (ext === ".md") {
    pegar(/^#{1,3}\s+(.{2,100})$/gm);
  } else if ([".sh", ".bash"].includes(ext)) {
    pegar(/^\s*(?:function\s+)?([a-z_][\w-]*)\s*\(\)\s*\{/gm);
  }
  return [...s].slice(0, 200);
}

function tituloDe(caminho, texto) {
  if (caminho.toLowerCase().endsWith(".md")) return /^#\s+(.+)$/m.exec(texto)?.[1]?.trim();
  const l = texto.split("\n").find((x) => /^\s*(\/\/|#|--|\/\*|\*)\s*\S/.test(x) && !x.startsWith("#!"));
  return l?.replace(/^\s*(\/\/|#|--|\/\*+|\*)\s*/, "").trim().slice(0, 200);
}

const BINARIOS = /\.(png|jpe?g|gif|webp|avif|ico|mp4|webm|mov|mp3|wav|ogg|woff2?|ttf|otf|pdf|zip|gz|tgz|jar|apk|exe|dll|so|wasm|lock|bin|psd|ai|sketch|fig)$/i;

async function main() {
  const sha = execFileSync("git", ["-C", DIR, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (!FORCAR) {
    const estado = await rpc("repo_indice_estado", {});
    if (estado?.[REPO]?.sha === sha) { console.log(JSON.stringify({ repo: REPO, sha: sha.slice(0, 8), pulado: "índice já está neste commit" })); return; }
  }
  const arquivos = execFileSync("git", ["-C", DIR, "ls-files"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter(Boolean);
  const itens = [];
  for (const caminho of arquivos) {
    if (BINARIOS.test(caminho) || /(^|\/)(node_modules|dist|target|\.next|vendor)\//.test(caminho)) continue;
    let bytes = 0, texto = "";
    try { bytes = statSync(path.join(DIR, caminho)).size; if (bytes <= 400_000) texto = readFileSync(path.join(DIR, caminho), "utf8"); } catch { continue; }
    if (texto.includes("\u0000")) continue;
    itens.push({ caminho, tipo: path.extname(caminho).slice(1).toLowerCase() || "sem", bytes, linhas: texto ? texto.split("\n").length : null,
      titulo: texto ? tituloDe(caminho, texto) : null, simbolos: texto ? simbolosDe(caminho, texto) : [] });
  }
  let gravados = 0, apagados = 0;
  for (let i = 0; i < itens.length; i += 400) {
    const final = i + 400 >= itens.length;
    const r = await rpc("repo_arquivos_gravar", { p: { repo: REPO, sha, arquivos: itens.slice(i, i + 400), final } });
    gravados += r.gravados; apagados += r.apagados;
  }
  console.log(JSON.stringify({ repo: REPO, sha: sha.slice(0, 8), arquivos: itens.length, gravados, apagados }));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("indexar-repos.mjs")) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
