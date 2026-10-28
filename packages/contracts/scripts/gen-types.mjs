// Gera os tipos TypeScript em src/generated/ a partir de schemas/*.schema.json.
// Uso: `npm run gen-types` (grava) · o teste tipos-gerados.test.ts chama gerarTudo() e compara com o disco.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "json-schema-to-typescript";

const aqui = dirname(fileURLToPath(import.meta.url));
const SCHEMAS = resolve(aqui, "..", "schemas");
export const SAIDA = resolve(aqui, "..", "src", "generated");

// arquivo do schema -> [arquivo gerado, nome do tipo raiz]
export const ALVOS = [
  ["02_evento.schema.json", "event", "EventV1"],
  ["03_comando.schema.json", "command", "CommandV1"],
  ["04_task_packet.schema.json", "packet", "PacketV1"],
  ["05_continuidade.schema.json", "continuity", "ContinuityV1"],
];

const CABECALHO =
  "/* GERADO por scripts/gen-types.mjs a partir de schemas/. Não edite à mão: rode `npm run gen-types`. */";

export async function gerarTudo() {
  const saida = {};
  for (const [arquivoSchema, base, nomeRaiz] of ALVOS) {
    const schema = JSON.parse(readFileSync(join(SCHEMAS, arquivoSchema), "utf8"));
    // título e $id viram nomes de tipo ilegíveis; o nome do tipo raiz é dado aqui.
    delete schema.title;
    delete schema.$id;
    // if/then não tem tradução em TypeScript e o gerador o trata como interseção vazia; os tipos de
    // cada `data`/`payload` saem dos $defs (unreachableDefinitions) e quem valida de verdade é o Ajv.
    delete schema.allOf;
    const ts = await compile(schema, nomeRaiz, {
      bannerComment: CABECALHO,
      unreachableDefinitions: true,
      maxItems: -1,
      style: { singleQuote: false, semi: true, printWidth: 100, trailingComma: "all" },
    });
    saida[`${base}.ts`] = ts
      .replace(/\r\n/g, "\n")
      // sem $id o gerador escreve "referenced by `undefined`"; o comentário não informa nada.
      .replace(
        /\/\*\*\n \* This interface was referenced by `undefined`'s JSON-Schema\n \* via the `definition` "[^"]+"\.\n \*\/\n/g,
        "",
      );
  }
  return saida;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arquivos = await gerarTudo();
  mkdirSync(SAIDA, { recursive: true });
  for (const [nome, conteudo] of Object.entries(arquivos)) {
    writeFileSync(join(SAIDA, nome), conteudo, "utf8");
    console.log(`gen-types: ${nome}`);
  }
}
