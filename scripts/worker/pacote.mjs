#!/usr/bin/env node
// Pacote de pedido ao Worker (processo/11): monta POR CÓDIGO o pedido com os 2 MDs base do projeto
// (contexto/projetos/<slug>/contexto-da-empresa.md e contexto-do-projeto.md) + o que extrair (2 a 4 parágrafos
// que o modelo remetente escreveu) + o formato de retorno. O modelo remetente não lê nem copia os MDs: gasta
// tokens só nos parágrafos do pedido (ordem do Gabriel, 03/11/2026).
//
// CLI:  node scripts/worker/pacote.mjs --projeto k2con --extrair "texto" | --extrair-arquivo pedido.md
//         [--retorno arquivo|texto|indice] [--fonte "link, caminho ou anexo"] [--entrega "onde devolver"] [--saida arquivo.md]
//       node scripts/worker/pacote.mjs --medir --projeto k2con   (tamanho dos 2 MDs, sem pedido)
// Uso em código: import { montarPacote, comContextoDoProjeto } from './pacote.mjs'
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MARCA = '=== PACOTE DE PEDIDO AO WORKER ===';
const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;
const AVISO = /<!-- aviso-do-metodo -->[\s\S]*?<!-- \/aviso-do-metodo -->\s*/g;

export const ARQUIVOS = { empresa: 'contexto-da-empresa.md', projeto: 'contexto-do-projeto.md' };

/** Os três formatos de retorno que o Gabriel definiu (arquivo pronto, texto estruturado, índice detalhado e contextual). */
export const RETORNOS = {
  arquivo: `FORMATO DE RETORNO: ARQUIVO PRONTO. Entregue o arquivo final (imagem, documento, código) já construído, na melhor resolução ou qualidade que a ferramenta der, sem pedir confirmação intermediária. Diga em uma linha onde ele ficou (nome e caminho ou link) e o que escolheu quando o pedido deixou margem. Não devolva rascunho nem descrição do que faria.`,
  texto: `FORMATO DE RETORNO: TEXTO ESTRUTURADO. Devolva só o que foi pedido, em Markdown estruturado (títulos, tabelas e listas curtas), bem menor que a fonte: o necessário e nada de contexto que eu já tenho nos MDs acima. Cada fato com a origem exata (arquivo e linha, página, seção ou link). Quando não achar, escreva "não encontrei" em vez de supor.`,
  indice: `FORMATO DE RETORNO: ÍNDICE DETALHADO E CONTEXTUAL. A fonte é grande demais para eu ler inteira: não resuma, INDEXE. Devolva uma tabela com uma linha por trecho relevante: id; localização exata (arquivo e caminho, página, seção, link ou âncora); do que trata em uma frase; entidades e palavras-chave (para busca por embeddings); por que importa para este projeto, ligando ao contexto dos MDs acima; tamanho aproximado do trecho. Depois da tabela: (1) a ordem recomendada de leitura; (2) o que NÃO vale ler; (3) lacunas que a fonte deixa sem resposta. Sem citar trecho longo: o ponteiro exato basta, eu leio só o que o índice apontar.`,
};

const quando = (s) => (s ? s : 'não informado');

/** Tira o aviso do método (já vai no começo do prompt do executor; repeti-lo em cada MD só gasta token). */
export function semAviso(texto) {
  return String(texto).replace(AVISO, '').trim();
}

/** Lê os 2 MDs do projeto. Devolve { slug, empresa, projeto, faltam } (faltam = nomes dos que não existem). */
export function lerContexto(slug, raiz = RAIZ) {
  if (!SLUG.test(String(slug ?? ''))) throw new Error(`projeto inválido: ${JSON.stringify(slug)}`);
  const dir = path.join(raiz, 'contexto', 'projetos', slug);
  const saida = { slug, empresa: '', projeto: '', faltam: [] };
  for (const [k, nome] of Object.entries(ARQUIVOS)) {
    try { saida[k] = semAviso(fs.readFileSync(path.join(dir, nome), 'utf8')); } catch { saida.faltam.push(nome); }
  }
  return saida;
}

/**
 * Monta o pacote. `extrair` = os 2 a 4 parágrafos do remetente. `retorno` = arquivo | texto | indice (ou texto livre).
 * Sem os MDs do projeto o pacote sai assim mesmo e diz quais faltam (nada é inventado para tapar buraco).
 */
export function montarPacote({ projeto, extrair, retorno = 'texto', fonte, entrega }, raiz = RAIZ) {
  if (!String(extrair ?? '').trim()) throw new Error('falta o que extrair (os 2 a 4 parágrafos do pedido)');
  const c = lerContexto(projeto, raiz);
  const partes = [MARCA, `Projeto: ${projeto}`];
  partes.push('', '## 1. CONTEXTO DA EMPRESA (contexto-da-empresa.md)', c.empresa || `(arquivo ausente: contexto/projetos/${projeto}/${ARQUIVOS.empresa}; não suponha o que não está aqui)`);
  partes.push('', '## 2. CONTEXTO DO PROJETO (contexto-do-projeto.md)', c.projeto || `(arquivo ausente: contexto/projetos/${projeto}/${ARQUIVOS.projeto}; não suponha o que não está aqui)`);
  partes.push('', '## 3. O QUE EXTRAIR', String(extrair).trim());
  partes.push('', '## 4. FONTE', quando(fonte));
  partes.push('', '## 5. FORMATO DE RETORNO', RETORNOS[retorno] ?? retorno);
  partes.push('', '## 6. ONDE ENTREGAR', quando(entrega));
  return partes.join('\n');
}

/**
 * Para o executor da VPS: se o pedido traz `ref.projeto`, o prompt (os parágrafos do remetente) vira um pacote com os
 * 2 MDs. Sem `ref.projeto` ou se já é pacote, devolve o prompt como veio.
 */
export function comContextoDoProjeto(prompt, ref, raiz = RAIZ) {
  const slug = ref?.projeto;
  if (!slug || String(prompt).includes(MARCA)) return prompt;
  try {
    return montarPacote({ projeto: slug, extrair: prompt, retorno: ref.retorno ?? 'texto', fonte: ref.fonte, entrega: ref.entrega }, raiz);
  } catch {
    return prompt; // slug inválido ou prompt vazio: segue como estava
  }
}

function argumentos(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const k = argv[i].slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    a[k] = v;
  }
  return a;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = argumentos(process.argv.slice(2));
  try {
    if (a.medir) {
      const c = lerContexto(a.projeto);
      console.log(JSON.stringify({ projeto: a.projeto, empresa_bytes: Buffer.byteLength(c.empresa), projeto_bytes: Buffer.byteLength(c.projeto), faltam: c.faltam }));
    } else {
      const extrair = a['extrair-arquivo'] ? fs.readFileSync(a['extrair-arquivo'], 'utf8') : a.extrair;
      const texto = montarPacote({ projeto: a.projeto, extrair, retorno: a.retorno, fonte: a.fonte, entrega: a.entrega });
      if (a.saida) { fs.writeFileSync(a.saida, texto); console.log(JSON.stringify({ saida: a.saida, bytes: Buffer.byteLength(texto) })); } else console.log(texto);
    }
  } catch (e) {
    console.error(JSON.stringify({ error: 'pacote', message: e.message }));
    process.exit(2);
  }
}
