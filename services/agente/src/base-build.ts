// Monta a BASE cacheável a partir dos MDs da raiz do repositório, em ordem fixa.
// Usada pelo script `npm run base:build` e pelos testes. Nada que varia (data, id, usuário) entra aqui.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

/** Ordem fixa da BASE. Mudar a ordem ou o texto invalida o cache de prompt de todas as conversas. */
export const ARQUIVOS_DA_BASE = [
  "CLAUDE.md",
  "processo/01_REGRAS_DE_EXECUCAO.md",
  "processo/02_EFFICIENCY_RULES.md",
  "processo/03_BRANCHES_E_COMMITS.md",
  "contexto/MESTRE_CONTEXTO_SINTETICA.md",
  "painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md",
  "painel/contratos/10_vega_personagem_e_voz.md",
  "painel/contratos/11_geracao_de_midia_e_frontend.md",
  "services/agente/instrucoes/GUIA_DO_BANCO.md",
] as const;

const CABECALHO =
  "Você trabalha para a Sintetica Solutions. Abaixo estão as regras de trabalho, o contexto da empresa, o contrato do agente do painel e o guia do banco. " +
  "Siga-os. Responda em português do Brasil.";

/**
 * Seções que precisam estar na BASE, por arquivo. O build falha se faltar alguma.
 * Contrato 07: roteamento e rituais (T5). Contrato 11: qual gerador para quê e a ligação com o front-end (B12). Guia do banco: o que o agente não pode fazer e o que ainda não existe
 * (sem essa seção ele inventaria ferramenta de coleção ou bucket).
 */
const SECOES_OBRIGATORIAS: Record<string, { rotulo: string; secoes: string[] }> = {
  "painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md": { rotulo: "do contrato 07", secoes: ["## 5. Roteamento", "## 6. Rituais"] },
  "painel/contratos/11_geracao_de_midia_e_frontend.md": {
    rotulo: "do contrato 11",
    secoes: ["## 1. Qual gerador para quê", "## 5. Ligação com o repositório de front-end"],
  },
  "services/agente/instrucoes/GUIA_DO_BANCO.md": { rotulo: "do guia do banco", secoes: ["## 5. O que você não pode fazer", "## 6. Ainda não existe"] },
};

export interface ResultadoDaBase {
  texto: string;
  sha256: string;
  caracteres: number;
  arquivos: { caminho: string; sha256: string }[];
}

function sha(t: string): string {
  return createHash("sha256").update(t, "utf8").digest("hex");
}

export function montarBase(raiz: string): ResultadoDaBase {
  const arquivos: ResultadoDaBase["arquivos"] = [];
  const textos = new Map<string, string>();
  const partes = ARQUIVOS_DA_BASE.map((rel) => {
    // Normaliza fim de linha e BOM: o mesmo conteúdo precisa gerar os mesmos bytes em qualquer máquina.
    const txt = readFileSync(path.join(raiz, rel), "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
    textos.set(rel, txt);
    arquivos.push({ caminho: rel, sha256: sha(txt) });
    return `<arquivo caminho="${rel}">\n${txt}\n</arquivo>`;
  });
  const texto = `${CABECALHO}\n\n${partes.join("\n\n")}`;
  for (const [rel, { rotulo, secoes }] of Object.entries(SECOES_OBRIGATORIAS)) {
    for (const secao of secoes) {
      if (!textos.get(rel)?.includes(secao)) throw new Error(`BASE sem a seção obrigatória ${rotulo}: "${secao}"`);
    }
  }
  return { texto, sha256: sha(texto), caracteres: texto.length, arquivos };
}
