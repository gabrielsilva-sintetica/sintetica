// Busca no conhecimento do Distilla (o índice gerado por montarConhecimento). BM25 simples, sem dependência:
// palavras sem acento e em minúsculas, peso extra para o título da seção e o caminho do arquivo.
import type { Conhecimento, Pedaco } from "./base.ts";

export interface Achado {
  arquivo: string;
  secao: string;
  trecho: string;
  pontos: number;
}

const PARADAS = new Set(
  "a o e de da do das dos em no na nos nas um uma uns umas para por com sem que se ao aos como mais menos ou the and of to in for is on with".split(" "),
);

export function palavras(t: string): string[] {
  return t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length > 1 && !PARADAS.has(p));
}

interface Indice {
  docs: { pedaco: Pedaco; tf: Map<string, number>; tamanho: number }[];
  df: Map<string, number>;
  media: number;
}

const CACHE = new WeakMap<Conhecimento, Indice>();

function indice(c: Conhecimento): Indice {
  const pronto = CACHE.get(c);
  if (pronto) return pronto;
  const df = new Map<string, number>();
  const docs = c.pedacos.map((pedaco) => {
    // Título da seção vale 2x e o caminho do arquivo 3x (o nome do guia diz muito do assunto).
    const ps = [...palavras(pedaco.texto), ...palavras(`${pedaco.secao} ${pedaco.secao} ${pedaco.arquivo} ${pedaco.arquivo} ${pedaco.arquivo}`)];
    const tf = new Map<string, number>();
    for (const p of ps) tf.set(p, (tf.get(p) ?? 0) + 1);
    for (const p of tf.keys()) df.set(p, (df.get(p) ?? 0) + 1);
    return { pedaco, tf, tamanho: ps.length };
  });
  const media = docs.reduce((s, d) => s + d.tamanho, 0) / Math.max(1, docs.length);
  const novo = { docs, df, media };
  CACHE.set(c, novo);
  return novo;
}

function trecho(texto: string, termos: string[], n = 700): string {
  const baixo = texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  let i = -1;
  for (const t of termos) {
    i = baixo.indexOf(t);
    if (i >= 0) break;
  }
  const ini = Math.max(0, i < 0 ? 0 : i - 200);
  const s = texto.slice(ini, ini + n).replace(/\s+\n/g, "\n").trim();
  return `${ini > 0 ? "…" : ""}${s}${ini + n < texto.length ? "…" : ""}`;
}

/** Os `limite` pedaços mais relevantes para a pergunta; `pasta` limita a um prefixo de caminho (ex.: topicos/). */
export function buscar(c: Conhecimento, pergunta: string, limite = 8, pasta?: string): Achado[] {
  const termos = [...new Set(palavras(pergunta))];
  if (termos.length === 0) return [];
  const { docs, df, media } = indice(c);
  const N = docs.length;
  const k1 = 1.4;
  const b = 0.72;
  const notas: Achado[] = [];
  for (const d of docs) {
    if (pasta && !d.pedaco.arquivo.startsWith(pasta)) continue;
    let s = 0;
    for (const t of termos) {
      const f = d.tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.tamanho) / media)));
    }
    if (s > 0) notas.push({ arquivo: d.pedaco.arquivo, secao: d.pedaco.secao, trecho: "", pontos: s });
  }
  notas.sort((x, y) => y.pontos - x.pontos);
  // No máximo dois pedaços por arquivo, para a lista não virar um arquivo só.
  const porArquivo = new Map<string, number>();
  const saida: Achado[] = [];
  for (const a of notas) {
    const n = porArquivo.get(a.arquivo) ?? 0;
    if (n >= 2) continue;
    porArquivo.set(a.arquivo, n + 1);
    const ped = docs.find((d) => d.pedaco.arquivo === a.arquivo && d.pedaco.secao === a.secao)!.pedaco;
    saida.push({ ...a, trecho: trecho(ped.texto, termos), pontos: Math.round(a.pontos * 100) / 100 });
    if (saida.length >= limite) break;
  }
  return saida;
}

const LIMITE_DE_LEITURA = 60_000;

/** Lê um arquivo do conhecimento inteiro ou só uma seção (título que contém `secao`). */
export function ler(c: Conhecimento, arquivo: string, secao?: string): { arquivo: string; texto: string; cortado: boolean } | null {
  const rel = arquivo.replace(/^agentes\/distilla\//, "").replace(/^\.?\//, "");
  const txt = c.arquivos[rel];
  if (txt === undefined) return null;
  let corpo = txt;
  if (secao) {
    const alvo = palavras(secao).join(" ");
    const linhas = txt.split("\n");
    const ini = linhas.findIndex((l) => /^#{1,4}\s/.test(l) && palavras(l).join(" ").includes(alvo));
    if (ini >= 0) {
      const nivel = /^(#+)/.exec(linhas[ini]!)![1]!.length;
      let fim = linhas.findIndex((l, i) => i > ini && new RegExp(`^#{1,${nivel}}\\s`).test(l));
      if (fim < 0) fim = linhas.length;
      corpo = linhas.slice(ini, fim).join("\n");
    }
  }
  const cortado = corpo.length > LIMITE_DE_LEITURA;
  return { arquivo: rel, texto: cortado ? corpo.slice(0, LIMITE_DE_LEITURA) : corpo, cortado };
}
