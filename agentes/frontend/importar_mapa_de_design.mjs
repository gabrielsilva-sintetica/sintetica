#!/usr/bin/env node
// importar_mapa_de_design.mjs — leva o mapa de design do repositório de front-end (design/grafo.json) para a coleção
// `conhecimento-frontend` do Supabase (contrato 11 §5, fase 1). Uma linha por família e por conceito.
//
// Uso:
//   node agentes/frontend/importar_mapa_de_design.mjs [--grafo <caminho>] [--previa]
// Padrão do grafo: C:\dev\aprendizado_frontend\design\grafo.json (ou A2A_FRONTEND_GRAFO).
// Credenciais: as mesmas do CLI `a2a` (A2A_SUPABASE_URL e A2A_SUPABASE_KEY no ambiente ou em ~/.a2a/env).
//
// Idempotente: a chave de cada registro é estável (`familia:<slug>`, `conceito:<slug>`); reimportar o mesmo grafo
// não muda nada. Um conceito que saiu do grafo é marcado `removido`, nunca apagado.
// --previa mostra o que mudaria e não escreve. Sem credenciais, mostra só o que seria gravado.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const COLECAO = 'conhecimento-frontend';
export const REPO = 'gabrielsilva-sintetica/aprendizado-frontend';
const GRAFO_PADRAO = 'C:\\dev\\aprendizado_frontend\\design\\grafo.json';
const LOTE = 100;

/** Grafo → registros da coleção. Função pura (o teste sem rede usa só ela e `planejar`). */
export function registrosDoGrafo(grafo) {
  if (!grafo || typeof grafo !== 'object' || !Array.isArray(grafo.conceitos) || typeof grafo.familias !== 'object') {
    throw new Error('grafo inválido: esperado {versao, gerado_em, familias: {...}, conceitos: [...]}');
  }
  const base = { repo: REPO, versao: grafo.versao ?? null, gerado_em: grafo.gerado_em ?? null, removido: false };
  const caminhoDoArtefato = (ref) => {
    const [tipo, nome] = String(ref).split(/:(.*)/s);
    return grafo.artefatos?.[tipo]?.[nome]?.caminho ?? null;
  };
  const artefatosPorConceito = new Map();
  for (const a of grafo.arestas ?? []) {
    if (a.tipo !== 'artefato') continue;
    const caminho = caminhoDoArtefato(a.para);
    if (!caminho) continue;
    if (!artefatosPorConceito.has(a.de)) artefatosPorConceito.set(a.de, new Set());
    artefatosPorConceito.get(a.de).add(caminho);
  }

  const familias = Object.entries(grafo.familias).map(([slug, f]) => ({
    key: `familia:${slug}`,
    tags: ['familia', slug],
    data: { ...base, tipo: 'familia', slug, titulo: f.nome ?? slug, frente: f.frente ?? null, caminho: 'design/mapa.md', ligacoes: [] },
  }));
  const conceitos = grafo.conceitos.map((c) => ({
    key: `conceito:${c.id}`,
    tags: ['conceito', c.familia, c.estado].filter(Boolean),
    data: {
      ...base,
      tipo: 'conceito',
      slug: c.id,
      titulo: c.titulo ?? c.id,
      familia: c.familia ?? null,
      grupo: c.grupo ?? null,
      pergunta: c.pergunta ?? null,
      estado: c.estado ?? null,
      revisado: c.revisado ?? null,
      caminho: c.arquivo ?? null,
      ligacoes: c.vizinhos ?? [],
      artefatos: [...(artefatosPorConceito.get(c.id) ?? [])].sort(),
      medidas: c.medidas ?? [],
    },
  }));
  return [...familias, ...conceitos];
}

// O banco (jsonb) devolve as chaves em outra ordem: compara com as chaves ordenadas.
const estavel = (v) =>
  Array.isArray(v) ? v.map(estavel) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, estavel(v[k])])) : v;
const igual = (a, b) => JSON.stringify(estavel(a)) === JSON.stringify(estavel(b));
/** Compara a importação nova com o que já está na coleção: o que criar, atualizar, deixar e marcar como removido. */
export function planejar(novos, existentes) {
  const atuais = new Map(existentes.map((r) => [r.key, r]));
  const chavesNovas = new Set(novos.map((r) => r.key));
  const plano = { criar: [], atualizar: [], iguais: [], remover: [] };
  for (const r of novos) {
    const atual = atuais.get(r.key);
    if (!atual) plano.criar.push(r);
    else if (igual(atual.data, r.data) && igual([...(atual.tags ?? [])].sort(), [...r.tags].sort())) plano.iguais.push(r);
    else plano.atualizar.push(r);
  }
  for (const atual of existentes) {
    if (chavesNovas.has(atual.key) || atual.data?.removido === true) continue;
    plano.remover.push({ key: atual.key, data: { ...atual.data, removido: true }, tags: [...new Set([...(atual.tags ?? []), 'removido'])] });
  }
  return plano;
}

function argumentos(argv) {
  const a = { previa: false, grafo: process.env.A2A_FRONTEND_GRAFO || GRAFO_PADRAO };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--previa') a.previa = true;
    else if (argv[i] === '--grafo') a.grafo = argv[++i];
    else throw new Error(`argumento desconhecido: ${argv[i]} (use --grafo <caminho> e --previa)`);
  }
  return a;
}

async function lerExistentes(client) {
  const itens = [];
  let cursor = null;
  for (let pagina = 0; pagina < 50; pagina++) {
    const r = await client.queryRecords({ collection: COLECAO, include_deleted: true, order: 'asc', limit: 200, ...(cursor ? { cursor } : {}) });
    itens.push(...(r?.items ?? []));
    cursor = r?.next_cursor ?? null;
    if (!cursor) break;
  }
  return itens;
}

async function principal() {
  const args = argumentos(process.argv.slice(2));
  const grafo = JSON.parse(readFileSync(args.grafo, 'utf8'));
  const novos = registrosDoGrafo(grafo);
  const { A2AClient } = await import('../grokbot/cli/src/client.js');
  const { getConfig } = await import('../grokbot/cli/src/config.js');
  const client = new A2AClient(getConfig());

  if (client.mode !== 'supabase') {
    if (!args.previa) throw new Error('defina A2A_SUPABASE_URL e A2A_SUPABASE_KEY (ou ~/.a2a/env), ou rode com --previa');
    console.log(JSON.stringify({ previa: true, sem_credenciais: true, a_gravar: novos.length, grafo: { versao: grafo.versao, gerado_em: grafo.gerado_em } }, null, 2));
    return;
  }

  const plano = planejar(novos, await lerExistentes(client));
  const resumo = Object.fromEntries(Object.entries(plano).map(([k, v]) => [k, v.length]));
  if (args.previa) {
    const exemplos = Object.fromEntries(Object.entries(plano).filter(([k]) => k !== 'iguais').map(([k, v]) => [k, v.slice(0, 5).map((r) => r.key)]));
    console.log(JSON.stringify({ previa: true, colecao: COLECAO, ...resumo, exemplos }, null, 2));
    return;
  }

  const gravar = [...plano.criar, ...plano.atualizar, ...plano.remover];
  const recusados = [];
  for (let i = 0; i < gravar.length; i += LOTE) {
    const r = await client.putRecords({ collection: COLECAO, created_by: 'importar-mapa-de-design', records: gravar.slice(i, i + LOTE) });
    recusados.push(...(r?.rejected ?? []));
  }
  console.log(JSON.stringify({ colecao: COLECAO, ...resumo, recusados }, null, 2));
  if (recusados.length) process.exitCode = 4;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => {
    console.error(`erro: ${e.message}`);
    process.exitCode = 1;
  });
}
