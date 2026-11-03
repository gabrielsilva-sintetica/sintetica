// Grava a BASE do Atlas em base/ATLAS_BASE.txt (src/atlas/base.ts). Roda no build da imagem do Atlas (infra/atlas/Dockerfile).
// Uso: node scripts/montar-base-atlas.ts [--raiz <caminho do repositório>]
import { writeFileSync } from "node:fs";
import path from "node:path";
import { montarBaseDoAtlas } from "../src/atlas/base.ts";

const aqui = import.meta.dirname;
const idx = process.argv.indexOf("--raiz");
const raiz = path.resolve(idx >= 0 && process.argv[idx + 1] ? (process.argv[idx + 1] as string) : path.join(aqui, "..", "..", ".."));
const b = montarBaseDoAtlas(raiz);
writeFileSync(path.join(aqui, "..", "base", "ATLAS_BASE.txt"), b.texto, "utf8");
console.log(`BASE do Atlas: ${b.caracteres} caracteres, sha256 ${b.sha256.slice(0, 12)}…`);
