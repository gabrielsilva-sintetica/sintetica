// Enche a memória por projeto (painel.memoria) com o que o Vega e o Distilla mais consultam, em pedaços com embedding
// (Gemini gratuito). Incremental: só regrava pedaço novo ou que mudou (sha no meta). Rode a cada versão:
//   npm run memoria:indexar            (todas as fontes)        npm run memoria:indexar -- --previa   (só conta)
// Credenciais: A2A_SUPABASE_URL, A2A_SUPABASE_KEY e GEMINI_API_KEY do ambiente, ou dos arquivos locais
// ~/.sintetica/painel-supabase-a2.env.local e ~/.sintetica/painel-prod.env (só nomes aqui).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { criarMemoria, type ItemDeMemoria } from "../src/memoria.ts";

const RAIZ = path.resolve(import.meta.dirname, "..", "..", "..");
const PREVIA = process.argv.includes("--previa");
const TAMANHO = 2500;
// Nível gratuito do Gemini: ~30 mil tokens e 100 pedidos por minuto, ~1.000 pedidos por dia. Lotes de 20 a cada
// ~62 s e uma cota diária: o resto entra já pela busca por palavra e ganha embedding nas próximas rodadas.
// Cada pedaço conta como um pedido na cota diária (1.000). O 429 "Embed content requests per day limit exceeded" é a
// cota do dia gasta (por outra rodada ou outro chat): volta em ~24 h; lote menor aproveita melhor a sobra do dia.
const LOTE = 20;
const PAUSA_MS = 62_000;
const idx = process.argv.indexOf("--cota");
const COTA = idx >= 0 ? Number(process.argv[idx + 1]) : 900;

function env(nome: string): string | undefined {
  if (process.env[nome]) return process.env[nome];
  for (const arq of ["painel-supabase-a2.env.local", "painel-prod.env"]) {
    const p = path.join(os.homedir(), ".sintetica", arq);
    if (!existsSync(p)) continue;
    const linha = readFileSync(p, "utf8").split(/\r?\n/).find((l) => l.startsWith(`${nome}=`));
    if (linha) return linha.slice(nome.length + 1).replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const sha = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 16);

/** Corta por título; seção longa vira mais de um pedaço. */
function pedacos(texto: string): { secao: string; texto: string }[] {
  const saida: { secao: string; texto: string }[] = [];
  let secao = "";
  let atual: string[] = [];
  const fechar = () => {
    const t = atual.join("\n").trim();
    atual = [];
    for (let i = 0; i < t.length; i += TAMANHO) if (t.slice(i, i + TAMANHO).trim().length > 40) saida.push({ secao, texto: t.slice(i, i + TAMANHO) });
  };
  for (const l of texto.split("\n")) {
    const m = /^#{1,3}\s+(.+)/.exec(l);
    if (m) {
      fechar();
      secao = m[1]!.trim();
    }
    atual.push(l);
  }
  fechar();
  return saida;
}

function mds(dir: string, recursivo = false): string[] {
  const cheio = path.join(RAIZ, dir);
  if (!existsSync(cheio)) return [];
  const saida: string[] = [];
  for (const n of readdirSync(cheio).sort()) {
    const p = path.join(cheio, n);
    if (statSync(p).isDirectory()) {
      if (recursivo) saida.push(...mds(path.posix.join(dir, n), true));
    } else if (n.endsWith(".md") && n !== "README.md") saida.push(path.posix.join(dir, n));
  }
  return saida;
}

interface Fonte {
  arquivos: string[];
  projeto: (arquivo: string) => string;
  agente: ItemDeMemoria["agente"];
}

/** O que entra, por projeto. O conhecimento inteiro do Distilla já tem busca local (índice BM25 na BASE dele):
 *  aqui entram os guias de componentes, design, UX e copy, para a busca por sentido. */
const FONTES: Fonte[] = [
  { arquivos: [...mds("docs/memorias"), ...mds("docs/diario/execucoes")], projeto: () => "painel-a2a", agente: "ambos" },
  { arquivos: [...mds("docs/integracoes"), ...mds("painel/contratos"), ...mds("services/agente/instrucoes")], projeto: () => "painel-a2a", agente: "ambos" },
  { arquivos: mds("contexto/projetos"), projeto: (a) => path.basename(a, ".md"), agente: "ambos" },
  { arquivos: [...mds("contexto"), ...mds("processo")], projeto: () => "geral", agente: "ambos" },
  {
    arquivos: [
      "agentes/distilla/DISTILLA.md",
      "agentes/distilla/CARTILHA.md",
      ...mds("agentes/distilla/03_conhecimento/memorias"),
      ...mds("agentes/distilla/03_conhecimento/topicos"),
      ...mds("agentes/distilla/03_conhecimento/design/conceitos"),
      ...mds("agentes/distilla/03_conhecimento/copy", true),
      ...mds("agentes/distilla/04_recursos/toolkits", true),
    ],
    projeto: () => "geral",
    agente: "distilla",
  },
];

function itensDosArquivos(): ItemDeMemoria[] {
  const itens: ItemDeMemoria[] = [];
  for (const f of FONTES) {
    for (const rel of f.arquivos) {
      const p = path.join(RAIZ, rel);
      if (!existsSync(p)) continue;
      const texto = readFileSync(p, "utf8").replace(/\r\n/g, "\n");
      const titulo = (texto.split("\n").find((l) => l.startsWith("# ")) ?? rel).replace(/^#\s+/, "");
      pedacos(texto).forEach((pd, i) => {
        itens.push({
          projeto: f.projeto(rel),
          agente: f.agente,
          fonte: "md",
          chave: `${rel}#${i}`,
          titulo: pd.secao && pd.secao !== titulo ? `${titulo} — ${pd.secao}` : titulo,
          texto: pd.texto,
          caminho: rel,
          meta: { sha: sha(pd.texto) },
        });
      });
    }
  }
  return itens;
}

/** Os documentos que o Cobaia juntou (site da Sintetica e K2CON) e as execuções do Distilla, pela CLI a2a. */
function itensDasColecoes(): ItemDeMemoria[] {
  const cli = path.join(RAIZ, "agentes/grokbot/cli/bin/a2a.js");
  const ambiente = { ...process.env, A2A_SUPABASE_URL: env("A2A_SUPABASE_URL"), A2A_SUPABASE_KEY: env("A2A_SUPABASE_KEY"), A2A_AGENT_SLUG: "indexador-de-memoria", A2A_CONFIG_DIR: path.join(os.tmpdir(), "a2a-indexador") };
  const itens: ItemDeMemoria[] = [];
  for (const colecao of ["memorias-distilla", "distilla-execucoes"]) {
    let dados: { items?: { key: string; data: Record<string, unknown> }[] } = {};
    try {
      dados = JSON.parse(execFileSync("node", [cli, "registro", "consultar", "--colecao", colecao, "--limite", "200"], { env: ambiente as NodeJS.ProcessEnv, encoding: "utf8", maxBuffer: 1 << 28 }));
    } catch {
      console.warn(`coleção ${colecao}: não consegui ler (segue sem ela)`);
      continue;
    }
    for (const r of dados.items ?? []) {
      const d = r.data;
      const projetoBruto = typeof d.projeto === "string" ? d.projeto : r.key.split(":")[0] ?? "geral";
      const projeto = projetoBruto === "k2con-parceiros" ? "k2con" : projetoBruto;
      const texto = typeof d.texto === "string" ? d.texto : JSON.stringify(d.rodadas ?? d).slice(0, 20_000);
      pedacos(texto).forEach((pd, i) => {
        itens.push({
          projeto,
          agente: colecao === "distilla-execucoes" ? "distilla" : "ambos",
          fonte: colecao === "distilla-execucoes" ? "execucao" : "colecao",
          chave: `${colecao}:${r.key}#${i}`,
          titulo: `${typeof d.caminho === "string" ? d.caminho : r.key}${pd.secao ? ` — ${pd.secao}` : ""}`,
          resumo: typeof d.resumo === "string" ? d.resumo.slice(0, 600) : undefined,
          texto: pd.texto,
          caminho: `${colecao}:${r.key}`,
          meta: { sha: sha(pd.texto), origem: d.origem ?? null },
        });
      });
    }
  }
  return itens;
}

async function existentes(url: string, chave: string): Promise<Map<string, string>> {
  const m = new Map<string, string>();
  for (let de = 0; ; de += 1000) {
    const r = await fetch(`${url}/rest/v1/memoria?select=chave,meta&order=chave&offset=${de}&limit=1000`, {
      headers: { apikey: chave, authorization: `Bearer ${chave}`, "accept-profile": "painel" },
    });
    if (!r.ok) break;
    const linhas = (await r.json()) as { chave: string; meta: { sha?: string } }[];
    for (const l of linhas) m.set(l.chave, `${l.meta?.sha ?? ""}:${(l.meta as { emb?: boolean })?.emb ? 1 : 0}`);
    if (linhas.length < 1000) break;
  }
  return m;
}

const url = env("A2A_SUPABASE_URL");
const chave = env("A2A_SUPABASE_KEY");
const gemini = env("GEMINI_API_KEY");
if (!url || !chave) throw new Error("Faltam A2A_SUPABASE_URL e A2A_SUPABASE_KEY.");

const todos = [...itensDosArquivos(), ...itensDasColecoes()];
const ja = await existentes(url, chave);
// Prioridade do embedding: projetos (painel, K2CON, site…) e o método do Distilla antes do conhecimento geral.
const prioridade = (i: ItemDeMemoria) =>
  i.projeto !== "geral" ? 0 : /DISTILLA\.md|CARTILHA\.md|memorias\//.test(i.caminho ?? "") ? 1 : i.fonte !== "md" ? 1 : 2;
todos.sort((a, b) => prioridade(a) - prioridade(b));
const estado = (i: ItemDeMemoria) => ja.get(i.chave);
const assinatura = (i: ItemDeMemoria, emb: boolean) => `${(i.meta as { sha: string }).sha}:${emb ? 1 : 0}`;
// novo = não existe ou mudou; sem embedding = existe igual, mas ainda sem vetor
const novos = todos.filter((i) => !estado(i)?.startsWith((i.meta as { sha: string }).sha));
const semVetor = todos.filter((i) => estado(i) === assinatura(i, false));
const porProjeto = novos.reduce<Record<string, number>>((a, i) => ((a[i.projeto ?? "geral"] = (a[i.projeto ?? "geral"] ?? 0) + 1), a), {});
console.log(JSON.stringify({ pedacos: todos.length, a_gravar: novos.length, sem_vetor_ainda: semVetor.length, cota_de_embedding: COTA, por_projeto: porProjeto, embeddings: !!gemini }));
if (PREVIA || (novos.length === 0 && semVetor.length === 0)) process.exit(0);

// Na ordem de prioridade: os primeiros (até a cota) com embedding; o resto já entra só com palavras.
const fila = [...novos, ...semVetor].sort((a, b) => prioridade(a) - prioridade(b));
const comVetor = gemini ? fila.slice(0, COTA) : [];
const soPalavras = fila.slice(comVetor.length).filter((i) => novos.includes(i));
const memoriaComVetor = criarMemoria({ supabaseUrl: url, supabaseKey: chave, geminiApiKey: gemini });
const memoriaSoPalavras = criarMemoria({ supabaseUrl: url, supabaseKey: chave });
let gravados = 0;
let comEmbedding = 0;
for (let i = 0; i < soPalavras.length; i += 200) {
  const r = await memoriaSoPalavras.gravar(soPalavras.slice(i, i + 200).map((x) => ({ ...x, meta: { ...x.meta, emb: false } })));
  gravados += r.gravados;
}
console.log(`só palavras (já buscáveis): ${gravados}`);
for (let i = 0; i < comVetor.length; i += LOTE) {
  const lote = comVetor.slice(i, i + LOTE);
  const r = await memoriaComVetor.gravar(lote.map((x) => ({ ...x, meta: { ...x.meta, emb: true } })));
  if (r.com_embedding === 0) {
    // Embedding recusado (limite do nível gratuito): grava como "sem vetor" e para; a próxima rodada continua daqui.
    await memoriaSoPalavras.gravar(comVetor.slice(i).filter((x) => novos.includes(x)).map((x) => ({ ...x, meta: { ...x.meta, emb: false } })));
    console.log(`o Gemini recusou o lote ${i / LOTE + 1}: o resto fica só com palavras até a próxima rodada`);
    break;
  }
  gravados += r.gravados;
  comEmbedding += r.com_embedding;
  console.log(`lote ${i / LOTE + 1}/${Math.ceil(comVetor.length / LOTE)}: ${comEmbedding} com embedding`);
  if (i + LOTE < comVetor.length) await new Promise((ok) => setTimeout(ok, PAUSA_MS));
}
console.log(JSON.stringify({ gravados, com_embedding: comEmbedding }));
