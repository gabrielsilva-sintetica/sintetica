// Camadas de modelos da Sintetica. Uma chave por workspace; a ESCOLHA do modelo e feita aqui, no codigo.
// batedor  (Haiku 5.5)  -> leitura/pesquisa em massa; devolve SEMPRE resposta estruturada para a camada acima.
// operario (Sonnet 5.5) -> leitura de repositorios, treinamentos, busca de arquivos, debugging.
// gerente  (Opus 5.5)   -> gestao de tarefas, controle central, debugging dificil, estrategia e planos de execucao.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "..", "..");

// Precos em US$ por 1 milhao de tokens (referencia de 2026-10-06; conferir no Console).
// Escrita de cache = 1,25x a entrada; leitura de cache = 0,1x a entrada.
export const CAMADAS = {
  batedor: {
    modelo: "claude-haiku-5-5",
    effort: "low",
    max_tokens: 4000,
    preco: { entrada: 0.1, saida: 0.5 },
    papel:
      "PAPEL: batedor. Voce le muito material e devolve fatos para um agente mais capaz decidir. " +
      "Nao decida, nao opine, nao invente: so o que esta no material, com a fonte. Responda sempre no formato estruturado pedido.",
  },
  operario: {
    modelo: "claude-sonnet-5-5",
    effort: "medium",
    max_tokens: 8000,
    preco: { entrada: 2, saida: 10 },
    papel:
      "PAPEL: operario. Voce le repositorios e documentos, procura arquivos, depura e verifica. " +
      "Parta do relatorio estruturado do batedor quando houver, confira o que for duvidoso e aponte o que nao conseguiu verificar.",
  },
  gerente: {
    modelo: "claude-opus-5-5",
    effort: "high",
    max_tokens: 12000,
    preco: { entrada: 4, saida: 20 },
    papel:
      "PAPEL: gerente. Voce gerencia tarefas, controla o conjunto e desenha estrategias e planos de execucao. " +
      "Entregue planos com criterios de aceite verificaveis, divididos em frentes independentes, seguindo as regras de processo.",
  },
};

// Base estavel (identica em toda chamada => cacheavel). Ordem fixa, sem data/hora/ids.
const ARQUIVOS_BASE = [
  "CLAUDE.md",
  "processo/01_REGRAS_DE_EXECUCAO.md",
  "processo/02_EFFICIENCY_RULES.md",
  "processo/03_BRANCHES_E_COMMITS.md",
  "contexto/MESTRE_CONTEXTO_SINTETICA.md",
];

export function carregarBase() {
  const partes = ARQUIVOS_BASE.map((rel) => {
    const txt = fs.readFileSync(path.join(RAIZ, rel), "utf8").replace(/\r\n/g, "\n");
    return `<arquivo caminho="${rel}">\n${txt}\n</arquivo>`;
  });
  return (
    "Voce trabalha para a Sintetica Solutions. Abaixo estao as regras de trabalho e o contexto da empresa. " +
    "Siga-os. Responda em portugues do Brasil.\n\n" +
    partes.join("\n\n")
  );
}

export function carregarEnv() {
  const arq = path.join(RAIZ, ".env.local");
  if (fs.existsSync(arq)) process.loadEnvFile(arq);
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY ausente (esperado em .env.local ou no ambiente)");
}

export function custo(camada, usage) {
  const p = CAMADAS[camada].preco;
  const M = 1_000_000;
  const entrada = (usage.input_tokens ?? 0) * p.entrada;
  const escrita = (usage.cache_creation_input_tokens ?? 0) * p.entrada * 1.25;
  const leitura = (usage.cache_read_input_tokens ?? 0) * p.entrada * 0.1;
  const saida = (usage.output_tokens ?? 0) * p.saida;
  return (entrada + escrita + leitura + saida) / M;
}

// Chamada padrao: sistema = [BASE (cache), PAPEL (cache)]; o que varia (a pergunta) fica por ultimo, sem marcador.
export async function chamar(client, camada, mensagem, { schema, base } = {}) {
  const c = CAMADAS[camada];
  const params = {
    model: c.modelo,
    max_tokens: c.max_tokens,
    system: [
      { type: "text", text: base, cache_control: { type: "ephemeral" } },
      { type: "text", text: c.papel, cache_control: { type: "ephemeral" } },
    ],
    messages: [{ role: "user", content: mensagem }],
    output_config: { effort: c.effort },
  };
  const t0 = Date.now();
  let resp;
  if (schema) {
    params.output_config.format = zodOutputFormat(schema);
    resp = await client.messages.parse(params);
  } else {
    resp = await client.messages.create(params);
  }
  const texto = (resp.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  return {
    camada,
    modelo: c.modelo,
    ms: Date.now() - t0,
    parado_por: resp.stop_reason,
    usage: resp.usage,
    custo_usd: custo(camada, resp.usage),
    texto,
    estruturado: resp.parsed_output ?? null,
  };
}

export { Anthropic };
