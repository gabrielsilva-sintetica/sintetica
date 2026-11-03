// Monta a BASE cacheável a partir dos MDs da raiz do repositório, em ordem fixa.
// Usada pelo script `npm run base:build` e pelos testes. Nada que varia (data, id, usuário) entra aqui.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { AVISO_DO_METODO } from "./metodo.ts";

/**
 * A BASE em três camadas de cache, da que menos muda para a que mais muda (commits por arquivo em 7 dias, medidos em
 * 2026-10-30). Cada camada fecha num ponto de cache: um deploy que só mexe na camada volátil relê as outras do cache
 * e regrava só o fim. Mudar a ordem ou o texto de uma camada invalida ela e as seguintes.
 */
export const CAMADAS_DA_BASE = {
  /** Até 3 commits na semana. */
  estavel: [
    "processo/02_EFFICIENCY_RULES.md",
    "processo/03_BRANCHES_E_COMMITS.md",
    "processo/04_RITUAL_DE_SESSAO.md",
    "contexto/MESTRE_CONTEXTO_SINTETICA.md",
    "a2a/00_LEIA_PRIMEIRO.md",
    "docs/integracoes/drive.md",
    "docs/integracoes/colab.md",
    "docs/integracoes/painel-web.md",
    "docs/integracoes/painel-chat.md",
    "docs/integracoes/painel-tarefas.md",
    "docs/integracoes/painel-operacao.md",
    "docs/integracoes/painel-vega.md",
    "docs/integracoes/geracao-de-midia.md",
    "docs/integracoes/frontend.md",
    "docs/integracoes/distilla.md",
    "docs/ambiente/INFRAESTRUTURA.md",
    "docs/ambiente/CHAVES_DE_API_POR_SERVICO.md",
  ],
  /** De 4 a 7 commits. */
  media: [
    "CLAUDE.md",
    "processo/00_INDICE.md",
    "processo/01_REGRAS_DE_EXECUCAO.md",
    "processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md",
    "processo/07_ORIENTACOES_DO_GABRIEL.md",
    "processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md",
    "processo/09_METODO_COMPLETO_DE_EFICIENCIA.md",
    "processo/10_HIERARQUIA_E_TERCEIRIZACAO.md",
    "painel/contratos/09_identidade_visual_e_front.md",
    "painel/contratos/10_vega_personagem_e_voz.md",
    "painel/contratos/11_geracao_de_midia_e_frontend.md",
    "docs/integracoes/agente.md",
    "docs/integracoes/supabase.md",
    "docs/integracoes/cursor.md",
    "docs/integracoes/grokbot.md",
  ],
  /** 8 commits ou mais, e os guias do agente, que fecham a BASE. */
  volatil: [
    "painel/00_PLANO_MESTRE.md",
    "painel/contratos/06_api_rest_endpoints.md",
    "painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md",
    "docs/integracoes/README.md",
    "docs/integracoes/painel-api.md",
    "docs/ambiente/ENV_E_CHAVES.md",
    "docs/ambiente/MAPA_DAS_CONEXOES.md",
    "docs/integracoes/manual-de-bordo.md",
    "services/agente/instrucoes/GUIA_DO_BANCO.md",
    "services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md",
    "services/agente/instrucoes/FROTA_DO_GROK.md",
    "services/agente/instrucoes/ACESSOS_E_CAMINHOS.md",
    "services/agente/instrucoes/METODO_DE_EFICIENCIA.md",
    "services/agente/instrucoes/INDICE_DO_REPOSITORIO.md",
  ],
} as const;

/**
 * Referência sob demanda (31/10, rodada de otimização do Cloud Cursor). Medido: cada volta do Vega relê a BASE do cache
 * (~237 mil tokens, ~US$ 0,07 no Sonnet) e o custo de uma pergunta é quase só o número de voltas. Estes documentos são
 * referência técnica (rotas, variáveis, contratos, histórico de integração) que o Vega consulta de vez em quando: na BASE
 * fica só o caminho, o título e os títulos das seções; o texto inteiro ele lê quando precisa (achar_no_repo acha o lugar,
 * ler_md_repositorio ou repo_pelo_cursor leem). Bônus de cache: mudar o corpo de um deles não muda a BASE, só os títulos.
 */
export const SOB_DEMANDA: ReadonlySet<string> = new Set([
  "docs/integracoes/agente.md",
  "docs/ambiente/ENV_E_CHAVES.md",
  "docs/integracoes/cursor.md",
  "docs/integracoes/painel-api.md",
  "docs/integracoes/supabase.md",
  "painel/00_PLANO_MESTRE.md",
  "painel/contratos/06_api_rest_endpoints.md",
  "docs/integracoes/grokbot.md",
  // 01/11, rodada 6 (Vega no Haiku): referência que se acha pelo índice (achar_no_repo) e se lê quando precisa
  "services/agente/instrucoes/INDICE_DO_REPOSITORIO.md",
  "docs/integracoes/painel-chat.md",
  "docs/integracoes/drive.md",
  "docs/integracoes/painel-vega.md",
  "docs/ambiente/CHAVES_DE_API_POR_SERVICO.md",
  "docs/ambiente/INFRAESTRUTURA.md",
  "docs/integracoes/painel-operacao.md",
  "docs/integracoes/README.md",
  "docs/integracoes/frontend.md",
  "docs/integracoes/colab.md",
  "docs/integracoes/geracao-de-midia.md",
  "docs/integracoes/distilla.md",
  "docs/integracoes/painel-tarefas.md",
  "docs/integracoes/painel-web.md",
  "painel/contratos/09_identidade_visual_e_front.md",
  // os resumos 00 a 04 repetem o texto do Gabriel, que fica inteiro no 06
  "processo/00_INDICE.md",
  "processo/02_EFFICIENCY_RULES.md",
  "processo/03_BRANCHES_E_COMMITS.md",
  "processo/04_RITUAL_DE_SESSAO.md",
]);

/** O que entra na BASE no lugar de um documento sob demanda: título e seções (##), sem o corpo. */
export function referenciaDe(rel: string, txt: string): string {
  const titulo = /^#\s+(.+)$/m.exec(txt)?.[1]?.trim() ?? rel;
  const secoes = [...txt.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1]!.trim()).slice(0, 40);
  return `<referencia caminho="${rel}">\n${titulo}. Texto inteiro sob demanda (ler_md_repositorio com este caminho, ou repo_pelo_cursor para um fato). Seções: ${secoes.join(" · ") || "(sem seções)"}\n</referencia>`;
}

/** Ordem fixa da BASE (as três camadas em sequência). */
export const ARQUIVOS_DA_BASE = [...CAMADAS_DA_BASE.estavel, ...CAMADAS_DA_BASE.media, ...CAMADAS_DA_BASE.volatil] as const;

/** Separa as camadas dentro do BASE.txt; `blocosDeSistema` corta por ele (o marcador não vai ao modelo). */
export const CORTE_DE_CACHE = "\n<<<CORTE_DE_CACHE>>>\n";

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
  "docs/integracoes/manual-de-bordo.md": { rotulo: "do Manual de Bordo", secoes: ["## 1. As camadas", "## 2. Para onde mandar cada coisa"] },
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
  const camada = (lista: readonly string[]) =>
    lista
      .map((rel) => {
        // Normaliza fim de linha e BOM: o mesmo conteúdo precisa gerar os mesmos bytes em qualquer máquina.
        const txt = readFileSync(path.join(raiz, rel), "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
        textos.set(rel, txt);
        if (SOB_DEMANDA.has(rel)) {
          const ref = referenciaDe(rel, txt);
          arquivos.push({ caminho: rel, sha256: sha(ref) });
          return ref;
        }
        arquivos.push({ caminho: rel, sha256: sha(txt) });
        return `<arquivo caminho="${rel}">\n${txt}\n</arquivo>`;
      })
      .join("\n\n");
  const texto = [
    `${CABECALHO}\n\n${AVISO_DO_METODO}\n\n${camada(CAMADAS_DA_BASE.estavel)}`,
    camada(CAMADAS_DA_BASE.media),
    camada(CAMADAS_DA_BASE.volatil),
  ].join(CORTE_DE_CACHE);
  for (const [rel, { rotulo, secoes }] of Object.entries(SECOES_OBRIGATORIAS)) {
    for (const secao of secoes) {
      if (!textos.get(rel)?.includes(secao)) throw new Error(`BASE sem a seção obrigatória ${rotulo}: "${secao}"`);
    }
  }
  return { texto, sha256: sha(texto), caracteres: texto.length, arquivos };
}
