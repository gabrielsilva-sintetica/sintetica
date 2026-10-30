// Monta a BASE cacheável a partir dos MDs da raiz do repositório, em ordem fixa.
// Usada pelo script `npm run base:build` e pelos testes. Nada que varia (data, id, usuário) entra aqui.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

/** Ordem fixa da BASE. Mudar a ordem ou o texto invalida o cache de prompt de todas as conversas. */
export const ARQUIVOS_DA_BASE = [
  "CLAUDE.md",
  "processo/00_INDICE.md",
  "processo/01_REGRAS_DE_EXECUCAO.md",
  "processo/02_EFFICIENCY_RULES.md",
  "processo/03_BRANCHES_E_COMMITS.md",
  "processo/04_RITUAL_DE_SESSAO.md",
  "contexto/MESTRE_CONTEXTO_SINTETICA.md",
  "a2a/00_LEIA_PRIMEIRO.md",
  "painel/00_PLANO_MESTRE.md",
  "painel/contratos/06_api_rest_endpoints.md",
  "painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md",
  "painel/contratos/09_identidade_visual_e_front.md",
  "painel/contratos/10_vega_personagem_e_voz.md",
  "painel/contratos/11_geracao_de_midia_e_frontend.md",
  "docs/integracoes/README.md",
  "docs/integracoes/agente.md",
  "docs/integracoes/painel-api.md",
  "docs/integracoes/supabase.md",
  "docs/integracoes/drive.md",
  "docs/integracoes/colab.md",
  "docs/integracoes/cursor.md",
  "docs/integracoes/grokbot.md",
  "docs/integracoes/painel-web.md",
  "docs/integracoes/painel-chat.md",
  "docs/integracoes/painel-tarefas.md",
  "docs/integracoes/painel-operacao.md",
  "docs/integracoes/painel-vega.md",
  "docs/integracoes/geracao-de-midia.md",
  "docs/integracoes/frontend.md",
  "docs/integracoes/distilla.md",
  "docs/ambiente/INFRAESTRUTURA.md",
  "docs/ambiente/ENV_E_CHAVES.md",
  "docs/ambiente/CHAVES_DE_API_POR_SERVICO.md",
  "services/agente/instrucoes/GUIA_DO_BANCO.md",
  "services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md",
  "services/agente/instrucoes/FROTA_DO_GROK.md",
  "services/agente/instrucoes/ACESSOS_E_CAMINHOS.md",
  "services/agente/instrucoes/INDICE_DO_REPOSITORIO.md",
] as const;

const CABECALHO =
  "Você é o Vega, o agente do painel A2A da Sintetica Solutions. Abaixo estão as regras de trabalho, o contexto da empresa, os contratos do painel, a documentação de cada integração, o guia do banco, o guia do painel e do Vega, o método da frota do Grok, os acessos e caminhos e o índice do repositório. " +
  "Siga-os. Responda em português do Brasil.";

/**
 * Seções que precisam estar na BASE, por arquivo. O build falha se faltar alguma.
 * Contrato 07: roteamento e rituais (T5). Guia do banco: o que o agente não pode fazer e o que ainda não existe
 * (sem essa seção ele inventaria ferramenta de coleção ou bucket).
 */
const SECOES_OBRIGATORIAS: Record<string, { rotulo: string; secoes: string[] }> = {
  "painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md": { rotulo: "do contrato 07", secoes: ["## 5. Roteamento", "## 6. Rituais"] },
  "painel/contratos/11_geracao_de_midia_e_frontend.md": { rotulo: "do contrato 11", secoes: ["## 1. Qual gerador para quê", "## 5. Ligação com o repositório de front-end"] },
  "services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md": { rotulo: "do guia do painel", secoes: ["## 1. Quem você é", "## 4. Como mexer no próprio painel", "## 6. Regra R10"] },
  "services/agente/instrucoes/GUIA_DO_BANCO.md": { rotulo: "do guia do banco", secoes: ["## 5. Limites reais", "## 6. Coleções, registros e buckets"] },
  "services/agente/instrucoes/FROTA_DO_GROK.md": { rotulo: "do método da frota", secoes: ["## 2. O fluxo de uma tarefa nova", "## 4. O que mandar sempre a cada bot"] },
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
