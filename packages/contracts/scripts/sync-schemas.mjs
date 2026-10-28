// Copia os schemas canônicos de painel/contratos para packages/contracts/schemas.
// A fonte é sempre painel/contratos; a cópia nunca é editada à mão (o teste schemas-iguais.test.ts confere byte a byte).
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
export const FONTE = resolve(aqui, "..", "..", "..", "painel", "contratos");
export const DESTINO = resolve(aqui, "..", "schemas");

export function listarSchemas(pasta) {
  return readdirSync(pasta).filter((nome) => nome.endsWith(".schema.json")).sort();
}

export function sincronizar() {
  mkdirSync(DESTINO, { recursive: true });
  const fonte = listarSchemas(FONTE);
  for (const antigo of listarSchemas(DESTINO)) {
    if (!fonte.includes(antigo)) rmSync(join(DESTINO, antigo));
  }
  for (const nome of fonte) copyFileSync(join(FONTE, nome), join(DESTINO, nome));
  return fonte;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const copiados = sincronizar();
  console.log(`sync-schemas: ${copiados.length} schemas copiados de painel/contratos`);
  for (const nome of copiados) console.log(`  - ${nome}`);
}
