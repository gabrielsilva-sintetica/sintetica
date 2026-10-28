// Teste de ponta a ponta das tres camadas + verificacao de cache de prompt.
// Cadeia: batedor (Haiku, saida estruturada) -> operario (Sonnet) -> gerente (Opus).
// Depois repete uma chamada curta em cada camada para provar que a BASE vem do cache (cache_read_input_tokens > 0).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { Anthropic, CAMADAS, carregarBase, carregarEnv, chamar } from "./camadas.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "..", "..");

carregarEnv();
const client = new Anthropic(); // le ANTHROPIC_API_KEY do ambiente; a chave nunca e impressa
const base = carregarBase();

const Relatorio = z.object({
  resumo: z.string(),
  clientes: z.array(z.object({ nome: z.string(), situacao: z.string(), fonte: z.string() })),
  divergencias: z.array(z.string()),
  lacunas: z.array(z.string()),
  confianca: z.enum(["alta", "media", "baixa"]),
});

const material = fs.readFileSync(path.join(RAIZ, "contexto/site/03_cases_e_clientes.md"), "utf8");
const resultados = [];

async function passo(nome, fn) {
  try {
    const r = await fn();
    resultados.push({ nome, ...r });
    const u = r.usage;
    console.log(
      `${nome}: ${r.modelo} | ${r.ms}ms | parou=${r.parado_por} | entrada=${u.input_tokens} escrita_cache=${u.cache_creation_input_tokens ?? 0} leitura_cache=${u.cache_read_input_tokens ?? 0} saida=${u.output_tokens} | US$ ${r.custo_usd.toFixed(4)}`
    );
    return r;
  } catch (e) {
    console.log(`${nome}: FALHOU -> ${e?.status ?? ""} ${e?.name ?? ""}: ${String(e?.message ?? e).slice(0, 300)}`);
    resultados.push({ nome, erro: String(e?.message ?? e).slice(0, 300) });
    return null;
  }
}

// 1) batedor: leitura em massa -> JSON estruturado
const b = await passo("1 batedor (estruturado)", () =>
  chamar(
    client,
    "batedor",
    "Leia o material a seguir (relatorio sobre clientes e cases exibidos no site) e extraia: resumo, lista de clientes com situacao e fonte, " +
      "divergencias com o contexto oficial (MESTRE_CONTEXTO_SINTETICA.md) e lacunas.\n\n<material>\n" + material + "\n</material>",
    { schema: Relatorio, base }
  )
);

// 2) operario: recebe o relatorio estruturado e verifica
const o = await passo("2 operario", () =>
  chamar(
    client,
    "operario",
    "Relatorio estruturado do batedor (JSON):\n" + JSON.stringify(b?.estruturado ?? { erro: "sem relatorio" }, null, 1) +
      "\n\nTarefa: aponte as 3 divergencias mais importantes para corrigir nos MDs do repositorio e diga em qual arquivo cada correcao deve entrar. Seja objetivo (ate 200 palavras).",
    { base }
  )
);

// 3) gerente: plano de execucao
const g = await passo("3 gerente", () =>
  chamar(
    client,
    "gerente",
    "Relatorio do batedor (JSON):\n" + JSON.stringify(b?.estruturado ?? {}, null, 1) +
      "\n\nAnalise do operario:\n" + (o?.texto ?? "(sem analise)") +
      "\n\nTarefa: escreva um plano de execucao curto (ate 6 passos) para corrigir as divergencias, com criterio de aceite por passo e quais passos podem rodar em paralelo. Ate 250 palavras.",
    { base }
  )
);

// 4) prova de cache: mesma BASE, pergunta diferente, uma por camada
console.log("\n--- Verificacao de cache (mesma base, pergunta curta nova) ---");
for (const camada of ["batedor", "operario", "gerente"]) {
  await passo(`cache ${camada}`, () =>
    chamar(client, camada, "Responda em uma frase: qual e a regra sobre commits durante a execucao de uma branch?", { base })
  );
}

// Resumo
const total = resultados.reduce((s, r) => s + (r.custo_usd ?? 0), 0);
const acertos = resultados.filter((r) => r.nome.startsWith("cache ") && (r.usage?.cache_read_input_tokens ?? 0) > 0).length;
console.log(`\nCusto total estimado do teste: US$ ${total.toFixed(4)}`);
console.log(`Camadas com cache lido na segunda chamada: ${acertos}/3`);
console.log(`Chamadas com falha: ${resultados.filter((r) => r.erro).length}`);

fs.writeFileSync(
  path.join(AQUI, "resultado-ultimo-teste.json"),
  JSON.stringify(
    {
      quando: new Date().toISOString(),
      camadas: Object.fromEntries(Object.entries(CAMADAS).map(([k, v]) => [k, { modelo: v.modelo, effort: v.effort }])),
      resultados: resultados.map((r) => ({ nome: r.nome, modelo: r.modelo, ms: r.ms, parado_por: r.parado_por, usage: r.usage, custo_usd: r.custo_usd, erro: r.erro, estruturado: r.estruturado, texto: r.texto?.slice(0, 1500) })),
      custo_total_usd: total,
      cache_acertos: acertos,
    },
    null,
    2
  )
);
