// BASE do Distilla (subagente de front-end do Vega) e o índice de busca do repositório dele (agentes/distilla).
// A BASE é pequena e cacheável: o método, as memórias de aplicação, a malha de design e o que o painel exige do front.
// O resto do repositório (319 MDs, ~4 MB) vira o índice: o Distilla busca só o que precisa (tokens enxutos).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { CORTE_DE_CACHE } from "../camadas.ts";
import { AVISO_DO_METODO } from "../metodo.ts";

/**
 * BASE do Distilla em duas camadas de cache: o conhecimento que quase não muda primeiro; o método, a CARTILHA, as
 * memórias, os contratos e o índice gerado (que mudam a cada versão) depois. Um deploy que só mexe no fim relê o começo.
 */
export const CAMADAS_DA_BASE_DISTILLA = {
  estavel: [
    "processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md",
    "processo/09_METODO_COMPLETO_DE_EFICIENCIA.md",
    "processo/10_HIERARQUIA_E_TERCEIRIZACAO.md",
    "agentes/distilla/MANIFESTO.md",
    "agentes/distilla/06_agente/especificacao.md",
    "agentes/distilla/03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md",
    "agentes/distilla/03_conhecimento/design/mapa.md",
    "agentes/distilla/04_recursos/toolkits/README.md",
    "agentes/distilla/04_recursos/toolkits/direcao-de-design/brief-de-design.md",
    "agentes/distilla/04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md",
    "agentes/distilla/04_recursos/toolkits/direcao-de-design/taxonomia-de-componentes.md",
    "agentes/distilla/04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md",
    "agentes/distilla/02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md",
  ],
  volatil: [
    "docs/ambiente/MAPA_DAS_CONEXOES.md",
    "painel/contratos/09_identidade_visual_e_front.md",
    "painel/contratos/11_geracao_de_midia_e_frontend.md",
    "docs/integracoes/pecas-visuais.md",
    "agentes/distilla/03_conhecimento/memorias/APLICACOES.md",
    "agentes/distilla/CARTILHA.md",
    "agentes/distilla/DISTILLA.md",
  ],
} as const;

/** Ordem fixa da BASE do Distilla (as duas camadas em sequência; o índice gerado fecha a volátil). */
export const ARQUIVOS_DA_BASE_DISTILLA = [...CAMADAS_DA_BASE_DISTILLA.estavel, ...CAMADAS_DA_BASE_DISTILLA.volatil] as const;

const CABECALHO =
  "Você é o Distilla, o subagente de front-end do Vega (painel A2A da Sintetica Solutions). Abaixo estão o seu método (DISTILLA.md), as memórias de como o seu conhecimento já foi aplicado, o mapa do seu repositório de front-end, os modelos de prompt e o que o painel exige do front. " +
  "A CARTILHA traz o essencial (caminhos, acessos ao banco, design, copy, UX, React e CSS, workers). No fim está o índice de todos os arquivos do seu repositório (caminho, título e do que trata): escolha por ele e abra com ler_conhecimento; use buscar_conhecimento quando não souber o arquivo. Escreva em português do Brasil.";

/** Seções que precisam estar na BASE do Distilla. O build falha se faltar alguma. */
const SECOES_OBRIGATORIAS: Record<string, string[]> = {
  "agentes/distilla/DISTILLA.md": ["## 4. O polimento 5x", "## 5. Os três geradores ao mesmo tempo", "## 6. Mini prompt-lens", "## 9. Formato de cada rodada", "## 10. Peças de altíssimo nível"],
};

export interface ResultadoDaBaseDistilla {
  texto: string;
  sha256: string;
  caracteres: number;
  arquivos: { caminho: string; sha256: string }[];
}

function sha(t: string): string {
  return createHash("sha256").update(t, "utf8").digest("hex");
}

function lerTexto(arquivo: string): string {
  // Mesmo conteúdo, mesmos bytes em qualquer máquina: sem BOM, fim de linha LF.
  return readFileSync(arquivo, "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
}

export function montarBaseDoDistilla(raiz: string): ResultadoDaBaseDistilla {
  const arquivos: ResultadoDaBaseDistilla["arquivos"] = [];
  const ler = (rel: string): string => {
    const txt = lerTexto(path.join(raiz, rel));
    for (const secao of SECOES_OBRIGATORIAS[rel] ?? []) {
      if (!txt.includes(secao)) throw new Error(`BASE do Distilla sem a seção obrigatória de ${rel}: "${secao}"`);
    }
    arquivos.push({ caminho: rel, sha256: sha(txt) });
    return `<arquivo caminho="${rel}">\n${txt}\n</arquivo>`;
  };
  const estavel = CAMADAS_DA_BASE_DISTILLA.estavel.map(ler).join("\n\n");
  const volatil = CAMADAS_DA_BASE_DISTILLA.volatil.map(ler).join("\n\n");
  // O índice gerado fecha a BASE: só muda quando muda um arquivo do conhecimento (o cache acompanha cada versão).
  const indice = indiceDoConhecimento(montarConhecimento(raiz));
  arquivos.push({ caminho: "(gerado) indice-do-conhecimento", sha256: sha(indice) });
  const texto = `${CABECALHO}\n\n${AVISO_DO_METODO}\n\n${estavel}${CORTE_DE_CACHE}${volatil}\n\n<arquivo caminho="(gerado) indice-do-conhecimento">\n${indice}\n</arquivo>`;
  return { texto, sha256: sha(texto), caracteres: texto.length, arquivos };
}

/** Título (1º `#`) e do que trata (1ª linha de texto) de cada MD do conhecimento, por pasta. */
export function indiceDoConhecimento(c: Conhecimento): string {
  const grupos = new Map<string, string[]>();
  for (const [arquivo, texto] of Object.entries(c.arquivos)) {
    const linhas = texto.split("\n");
    const titulo = (linhas.find((l) => /^#\s/.test(l)) ?? "").replace(/^#\s+/, "").trim();
    const resumo = (
      linhas.find((l) => {
        const x = l.trim();
        return x.length > 20 && !x.startsWith("#") && !x.startsWith("|") && !x.startsWith("```");
      }) ?? ""
    )
      .trim()
      .replace(/^>\s*/, "")
      .replace(/\*\*/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    const curto = resumo.length > 130 ? `${resumo.slice(0, 129)}…` : resumo;
    const pasta = arquivo.includes("/") ? arquivo.slice(0, arquivo.indexOf("/")) : "(raiz)";
    const linha = `- \`${arquivo}\` — ${titulo || "(sem título)"}${curto ? `: ${curto}` : ""}`;
    grupos.set(pasta, [...(grupos.get(pasta) ?? []), linha]);
  }
  const partes = [...grupos.entries()]
    .sort(([a], [b]) => (a === "(raiz)" ? -1 : b === "(raiz)" ? 1 : a.localeCompare(b)))
    .map(([pasta, ls]) => `### ${pasta === "(raiz)" ? "Raiz: estudos 01–35, método e regras" : `${pasta}/`} (${ls.length})\n${ls.join("\n")}`);
  return `# Índice do conhecimento do Distilla (gerado no build: ${Object.keys(c.arquivos).length} arquivos de agentes/distilla)\n\n${partes.join("\n\n")}`;
}

// ---------------------------------------------------------------- índice do conhecimento
/** Um pedaço de um MD: o arquivo (relativo a agentes/distilla), o título da seção e o texto. */
export interface Pedaco {
  arquivo: string;
  secao: string;
  texto: string;
}

export interface Conhecimento {
  /** Arquivo inteiro por caminho (relativo a agentes/distilla). */
  arquivos: Record<string, string>;
  pedacos: Pedaco[];
}

const PASTAS_FORA = new Set(["node_modules", ".git", "webstar_raw", "repos_ref", ".next", "dist"]);
const TAMANHO_DO_PEDACO = 3500;

function listarMds(pasta: string, raiz: string, saida: string[]): void {
  for (const nome of readdirSync(pasta)) {
    if (PASTAS_FORA.has(nome)) continue;
    const cheio = path.join(pasta, nome);
    const st = statSync(cheio);
    if (st.isDirectory()) listarMds(cheio, raiz, saida);
    else if (nome.endsWith(".md")) saida.push(path.relative(raiz, cheio).split(path.sep).join("/"));
  }
}

/** Corta um MD pelos títulos `#`/`##`/`###`; seção longa vira mais de um pedaço. */
export function pedacosDe(arquivo: string, texto: string): Pedaco[] {
  const saida: Pedaco[] = [];
  let secao = arquivo;
  let atual: string[] = [];
  const fechar = (): void => {
    const corpo = atual.join("\n").trim();
    atual = [];
    if (!corpo) return;
    for (let i = 0; i < corpo.length; i += TAMANHO_DO_PEDACO) saida.push({ arquivo, secao, texto: corpo.slice(i, i + TAMANHO_DO_PEDACO) });
  };
  for (const linha of texto.split("\n")) {
    const t = /^#{1,3}\s+(.+)/.exec(linha);
    if (t) {
      fechar();
      secao = t[1]!.trim();
    }
    atual.push(linha);
  }
  fechar();
  return saida;
}

/** Lê todos os MDs de agentes/distilla (fora clones e material bruto) e monta o índice. */
export function montarConhecimento(raiz: string): Conhecimento {
  const pasta = path.join(raiz, "agentes", "distilla");
  const lista: string[] = [];
  listarMds(pasta, pasta, lista);
  lista.sort();
  const arquivos: Record<string, string> = {};
  const pedacos: Pedaco[] = [];
  for (const rel of lista) {
    const txt = lerTexto(path.join(pasta, rel));
    arquivos[rel] = txt;
    pedacos.push(...pedacosDe(rel, txt));
  }
  return { arquivos, pedacos };
}
