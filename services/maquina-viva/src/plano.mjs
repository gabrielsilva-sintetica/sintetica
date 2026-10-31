// O que falta na galáxia (puro, sem rede): do dado real (projetos do painel e seções dos repositórios) sai a lista de
// corpos que deveriam existir; comparada com o que já existe (catálogo estático, índice da pirâmide, registro da máquina),
// sai o que criar e o que refazer porque o projeto mudou bastante. Chaves de corpo: docs/integracoes/niveis-de-detalhe.md §2.
import crypto from 'node:crypto';

/** O projeto que é a sede (já desenhada à mão) não ganha estação nova. */
const SEDE = 'painel-a2a';
const slugValido = (s) => /^[a-z0-9-]+$/.test(String(s || ''));

/** Texto que descreve o corpo: é dele que saem o brief, a impressão digital e a semelhança. */
export function textoDoDescritor(d) {
  return [d.nome, d.descricao, d.projetoNome, d.projetoResumo, ...(d.caminhos || [])].filter(Boolean).join(' \n ');
}

export const impressao = (d) => crypto.createHash('sha1').update(textoDoDescritor(d).toLowerCase()).digest('hex').slice(0, 16);

const PALAVRA = /[\p{L}\p{N}]{3,}/gu;
const palavras = (t) => new Set(String(t || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(PALAVRA) || []);

/** Semelhança de Jaccard entre os textos de dois descritores (1 = igual, 0 = nada em comum). */
export function semelhanca(a, b) {
  const A = palavras(textoDoDescritor(a));
  const B = palavras(textoDoDescritor(b));
  if (!A.size && !B.size) return 1;
  let comum = 0;
  for (const p of A) if (B.has(p)) comum += 1;
  return comum / (A.size + B.size - comum);
}

/**
 * Corpos que deveriam existir. Projeto de cliente sem planeta próprio no catálogo → `pecas/planeta-<slug>`; projeto da
 * Sintetica (internal, product) sem estação própria → `pecas/estacao-<slug>`; cada seção → `secoes/<projeto>--<secao>`.
 */
/** Escala pelo tamanho real (método da fábrica, 31/10): obra (planejada, sem código), região (a maior do projeto), cidade (150 arquivos ou mais), complexo. */
export function escalaDaSecao(s, maiorDoProjeto) {
  if (s.status === 'planned' || (!s.arquivos && s.status !== 'active')) return 'obra';
  if (s.arquivos && s.arquivos >= maiorDoProjeto) return 'regiao';
  return s.arquivos >= 150 ? 'cidade' : 'complexo';
}

export function desejados(projetos, secoes, catalogo, contextos = {}) {
  const porSlug = new Map(projetos.map((p) => [p.slug, p]));
  const lista = [];
  for (const p of projetos) {
    if (!slugValido(p.slug) || p.slug === SEDE || (p.status && p.status !== 'active')) continue;
    const cliente = p.kind === 'client';
    const id = `${cliente ? 'planeta' : 'estacao'}-${p.slug}`;
    if (catalogo.has(id)) continue;
    lista.push({
      corpo: `pecas/${id}`, tipo: cliente ? 'planeta' : 'estacao', familia: cliente ? 'planeta' : 'estacao', projeto: p.slug, secao: null,
      nome: p.name, descricao: p.summary || '', projetoNome: p.name, projetoResumo: p.summary || '', caminhos: [], cliente: cliente ? p.name : null, repoUrl: p.repo_url || null,
    });
  }
  const maior = {};
  for (const s of secoes) maior[s.projeto] = Math.max(maior[s.projeto] || 0, s.arquivos || 0);
  for (const s of secoes) {
    if (!slugValido(s.projeto) || !slugValido(s.secao)) continue;
    const p = porSlug.get(s.projeto);
    lista.push({
      corpo: `secoes/${s.projeto}--${s.secao}`, tipo: 'secao', familia: 'terreno', escala: escalaDaSecao(s, maior[s.projeto]), porque: s.porque || '', contexto: contextos[s.projeto] || '', projeto: s.projeto, secao: s.secao,
      nome: s.nome || s.secao, tipoSecao: s.tipo || null, descricao: s.descricao || '', projetoNome: p?.name || s.projeto, projetoResumo: p?.summary || '',
      caminhos: (s.caminhos || []).slice(0, 12), cliente: p?.kind === 'client' ? p.name : null, atividade: s.atividade || 0, repoUrl: s.repoUrl || p?.repo_url || null,
    });
  }
  return lista.map((d) => ({ ...d, impressao: impressao(d) }));
}

/**
 * Compara os desejados com o que existe. `registros`: linhas de `painel.galaxia_pecas` (com descritor); `indice`: os
 * corpos do `indice.json` do bucket. Devolve { criar, refazer, prontos, emAndamento, deFora }.
 */
export function comparar(lista, registros, indice, { refazerAbaixoDe = 0.55, agora = Date.now(), andamentoMaxMin = 360 } = {}) {
  const reg = new Map(registros.map((r) => [r.chave, r]));
  const corposNoIndice = new Set(Object.keys(indice?.corpos || {}));
  const r = { criar: [], refazer: [], prontos: [], emAndamento: [], deFora: [] };
  for (const d of lista) {
    const x = reg.get(d.corpo);
    if (!x) {
      // já está na pirâmide sem ter passado pela máquina (fábrica ou à mão): não se refaz
      (corposNoIndice.has(d.corpo) ? r.deFora : r.criar).push(d);
      continue;
    }
    if (x.estado === 'gerando' && agora - Date.parse(x.atualizado_em) < andamentoMaxMin * 60_000) {
      r.emAndamento.push(d);
      continue;
    }
    if (x.estado !== 'pronta') {
      r.criar.push({ ...d, versaoAnterior: x.versao, tentativa: true });
      continue;
    }
    if (x.impressao === d.impressao) {
      r.prontos.push(d);
      continue;
    }
    const s = semelhanca(x.descritor || {}, d);
    if (s < refazerAbaixoDe) r.refazer.push({ ...d, versaoAnterior: x.versao, semelhanca: Number(s.toFixed(2)) });
    else r.prontos.push({ ...d, semelhanca: Number(s.toFixed(2)) });
  }
  return r;
}

/** Ids do catálogo estático (`components/pecas/catalogo.ts`), lidos do texto: a máquina não importa TypeScript. */
export function idsDoCatalogo(texto) {
  return new Set([...String(texto).matchAll(/\bid:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]));
}

/** Versão do contrato (AAAA-MM-DD + letra): a próxima depois da que está no índice. */
export function proximaVersao(atual, hoje = new Date().toISOString().slice(0, 10)) {
  const m = String(atual || '').match(/^(\d{4}-\d{2}-\d{2})([a-z])$/);
  if (!m || m[1] !== hoje) return `${hoje}a`;
  return `${hoje}${String.fromCharCode(Math.min(m[2].charCodeAt(0) + 1, 122))}`;
}

/** Id da peça na fila da fábrica: o corpo com `/` trocado por `__` (a fábrica usa o id como pasta). */
export const idNaFabrica = (corpo) => corpo.replace('/', '__');
