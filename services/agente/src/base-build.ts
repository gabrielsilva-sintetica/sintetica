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
] as const;

const CABECALHO =
  "Você trabalha para a Sintetica Solutions. Abaixo estão as regras de trabalho, o contexto da empresa e o contrato do agente do painel. " +
  "Siga-os. Responda em português do Brasil.";

/** Seções do contrato 07 que precisam estar na BASE (T5: roteamento e rituais). */
const SECOES_OBRIGATORIAS = ["## 5. Roteamento", "## 6. Rituais"];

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
  const partes = ARQUIVOS_DA_BASE.map((rel) => {
    // Normaliza fim de linha e BOM: o mesmo conteúdo precisa gerar os mesmos bytes em qualquer máquina.
    const txt = readFileSync(path.join(raiz, rel), "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
    arquivos.push({ caminho: rel, sha256: sha(txt) });
    return `<arquivo caminho="${rel}">\n${txt}\n</arquivo>`;
  });
  const texto = `${CABECALHO}\n\n${partes.join("\n\n")}`;
  for (const secao of SECOES_OBRIGATORIAS) {
    if (!texto.includes(secao)) throw new Error(`BASE sem a seção obrigatória do contrato 07: "${secao}"`);
  }
  return { texto, sha256: sha(texto), caracteres: texto.length, arquivos };
}
