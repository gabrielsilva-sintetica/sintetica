// Script de build: lê os MDs da raiz do repositório e grava a BASE cacheável em base/BASE.txt (e o resumo em base/BASE.meta.json).
// Uso: npm run base:build [-- --raiz <caminho do repositório>]
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { montarBase } from "../src/base-build.ts";

const aqui = import.meta.dirname;
const idx = process.argv.indexOf("--raiz");
const raiz = path.resolve(idx >= 0 && process.argv[idx + 1] ? (process.argv[idx + 1] as string) : (process.env["AGENTE_RAIZ_REPO"] ?? path.join(aqui, "..", "..", "..")));

const base = montarBase(raiz);
const saida = path.join(aqui, "..", "base");
mkdirSync(saida, { recursive: true });
writeFileSync(path.join(saida, "BASE.txt"), base.texto, "utf8");
writeFileSync(
  path.join(saida, "BASE.meta.json"),
  JSON.stringify({ sha256: base.sha256, caracteres: base.caracteres, arquivos: base.arquivos }, null, 2) + "\n",
  "utf8",
);
console.log(`BASE gerada: ${base.caracteres} caracteres, sha256 ${base.sha256.slice(0, 12)}…, ${base.arquivos.length} arquivos.`);
