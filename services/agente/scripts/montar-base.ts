// Script de build: lê os MDs da raiz do repositório e grava a BASE cacheável em base/BASE.txt (e o resumo em base/BASE.meta.json).
// Uso: npm run base:build [-- --raiz <caminho do repositório>] [-- --manter-congelada]
// Com --manter-congelada (o deploy usa): as BASEs versionadas (base/BASE.txt e base/DISTILLA_BASE.txt) ficam como
// estão e só o índice do Distilla é montado. Assim o prefixo em cache não muda a cada deploy; a BASE só muda quando
// alguém roda `npm run cache:atualizar` de propósito e faz o commit (2026-10-30: 65% do gasto do dia era a BASE sendo
// regravada no cache depois de cada deploy).
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { montarBase } from "../src/base-build.ts";
import { montarBaseDoDistilla, montarConhecimento } from "../src/distilla/base.ts";

const aqui = import.meta.dirname;
const idx = process.argv.indexOf("--raiz");
const raiz = path.resolve(idx >= 0 && process.argv[idx + 1] ? (process.argv[idx + 1] as string) : (process.env["AGENTE_RAIZ_REPO"] ?? path.join(aqui, "..", "..", "..")));

const saida = path.join(aqui, "..", "base");
mkdirSync(saida, { recursive: true });
const congelada =
  process.argv.includes("--manter-congelada") && existsSync(path.join(saida, "BASE.txt")) && existsSync(path.join(saida, "DISTILLA_BASE.txt"));
if (congelada) console.log("BASEs congeladas mantidas (base/BASE.txt e base/DISTILLA_BASE.txt, versionadas).");
const base = montarBase(raiz);
if (!congelada) writeFileSync(path.join(saida, "BASE.txt"), base.texto, "utf8");
if (!congelada) writeFileSync(
  path.join(saida, "BASE.meta.json"),
  JSON.stringify({ sha256: base.sha256, caracteres: base.caracteres, arquivos: base.arquivos }, null, 2) + "\n",
  "utf8",
);
if (!congelada) console.log(`BASE gerada: ${base.caracteres} caracteres, sha256 ${base.sha256.slice(0, 12)}…, ${base.arquivos.length} arquivos.`);

// D3: a BASE do Distilla (cacheável) e o índice do repositório de front-end dele (agentes/distilla).
const baseD = montarBaseDoDistilla(raiz);
if (!congelada) writeFileSync(path.join(saida, "DISTILLA_BASE.txt"), baseD.texto, "utf8");
const conhecimento = montarConhecimento(raiz);
writeFileSync(path.join(saida, "DISTILLA_CONHECIMENTO.json"), JSON.stringify(conhecimento), "utf8");
console.log(
  `BASE do Distilla: ${baseD.caracteres} caracteres, sha256 ${baseD.sha256.slice(0, 12)}…; índice: ${Object.keys(conhecimento.arquivos).length} arquivos, ${conhecimento.pedacos.length} pedaços.`,
);
