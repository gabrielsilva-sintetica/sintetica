#!/usr/bin/env node
// Grava as regras do Gabriel por extenso (docs/integracoes/regras-do-gabriel-para-o-vega.txt) como memória fixa do Vega:
// uma entrada por projeto em painel.memoria (fonte=metodo, chave regras-do-gabriel:<projeto>:vega). Idempotente (upsert).
// Roda na VPS: node scripts/avisos/gravar-regras-na-memoria.mjs [--seco]. Env (só nome): PAINEL_DATABASE_URL.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.env.PAINEL_DATABASE_URL;
if (!url) { console.error('falta PAINEL_DATABASE_URL'); process.exit(2); }
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const texto = readFileSync(path.join(raiz, 'docs/integracoes/regras-do-gabriel-para-o-vega.txt'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
const tag = `r${randomBytes(6).toString('hex')}`;
const psql = (sql) => {
  const r = spawnSync('psql', [url, '-v', 'ON_ERROR_STOP=1', '-At'], { input: sql, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error((r.stderr || '').split(url)[0].slice(0, 400));
  return r.stdout.trim();
};
if (process.argv.includes('--seco')) { console.log(psql('select count(distinct projeto) from painel.memoria')); process.exit(0); }
psql(`
insert into painel.memoria (projeto, agente, fonte, chave, titulo, resumo, texto, caminho, meta)
select p.projeto, 'vega', 'metodo', 'regras-do-gabriel:' || p.projeto || ':vega', 'Regras do Gabriel (por extenso)',
       'Regras do Gabriel para o Vega: nunca afirmar sem testar, terceirizar com a frota, método do leitor, ler_md_repositorio para MDs, nenhum agente abre o Vega, nenhuma compra, cofre de acessos, pedido exato.',
       $${tag}$${texto}$${tag}$, 'docs/integracoes/regras-do-gabriel-para-o-vega.txt', jsonb_build_object('fixa', true, 'versao', 1)
  from (select distinct projeto from painel.memoria) p
on conflict (fonte, chave) do update set texto = excluded.texto, resumo = excluded.resumo, meta = excluded.meta, atualizado_em = now();`);
console.log(psql(`select count(*) || ' entradas; iguais ao texto: ' || count(*) filter (where texto = $${tag}$${texto}$${tag}$) from painel.memoria where fonte = 'metodo' and chave like 'regras-do-gabriel:%'`));

// Embedding das entradas fixas (fonte=metodo) que ainda não têm vetor: a busca da memória ordena por vetor primeiro, e
// entrada só com palavras perde para os pedaços dos MDs (medido em 03/11). Mesmo modelo e formato do agente (memoria.ts).
const chave = process.env.GEMINI_API_KEY;
if (!chave) { console.log('sem GEMINI_API_KEY: entradas ficam só com palavras'); process.exit(0); }
const linhas = JSON.parse(psql(`select coalesce(json_agg(json_build_object('id', id, 'doc', concat_ws(E'\n', titulo, resumo, texto))), '[]') from painel.memoria where fonte = 'metodo' and embedding is null`));
const unicos = [...new Set(linhas.map((l) => l.doc.slice(0, 8000)))];
if (!unicos.length) { console.log('todas as entradas fixas já têm vetor'); process.exit(0); }
const MODELO = 'gemini-embedding-001';
const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:batchEmbedContents`, {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': chave },
  body: JSON.stringify({ requests: unicos.map((t) => ({ model: `models/${MODELO}`, content: { parts: [{ text: t }] }, taskType: 'RETRIEVAL_DOCUMENT', outputDimensionality: 768 })) }),
});
if (!r.ok) { console.log('Gemini recusou (cota?):', r.status, '- as entradas ficam só com palavras até a próxima rodada'); process.exit(0); }
const emb = (await r.json()).embeddings;
const porDoc = new Map(unicos.map((t, i) => [t, emb[i].values]));
for (const l of linhas) {
  const v = porDoc.get(l.doc.slice(0, 8000));
  psql(`update painel.memoria set embedding = '[${v.join(',')}]'::extensions.vector(768) where id = '${l.id}'`);
}
console.log(psql(`select count(*) || ' entradas fixas com vetor de ' || (select count(*) from painel.memoria where fonte = 'metodo') from painel.memoria where fonte = 'metodo' and embedding is not null`));
