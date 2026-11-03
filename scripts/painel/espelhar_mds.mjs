#!/usr/bin/env node
// Espelha os MDs do repositório em painel.continuity_docs (o que `ler_md_repositorio` do Vega lê).
// Idempotente: cada MD entra uma vez por conteúdo (unique repo+path+content_hash); mudou o texto, entra uma versão nova
// e a mais recente é a que o Vega lê. Roda na VPS por timer (espelho-de-mds.timer), depois do `atualizar-repos`.
// Uso: node scripts/painel/espelhar_mds.mjs [--repo-dir <pasta>] [--repo <dono/nome>] [--seco]
// Env (só nomes): PAINEL_DATABASE_URL (arquivo ~/.sintetica/vps-db-direta.env na VPS).
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const raiz = path.resolve(arg('--repo-dir', process.cwd()));
const repo = arg('--repo', 'gabrielsilva-sintetica/sintetica');
const seco = process.argv.includes('--seco');
const url = process.env.PAINEL_DATABASE_URL;
if (!url) { console.error('falta PAINEL_DATABASE_URL'); process.exit(2); }

const git = (...a) => execFileSync('git', ['-C', raiz, ...a], { encoding: 'utf8', maxBuffer: 1 << 26 });
const sha = git('rev-parse', 'HEAD').trim();
const EXCLUIR = /(^|\/)(node_modules|\.claude|\.next|target|dist|res)\//;
const arquivos = git('ls-files', '*.md').split('\n').filter((p) => p && !EXCLUIR.test(p));

const tipo = (p) =>
  p.startsWith('docs/diario/execucoes/') ? 'execution_md'
  : p.startsWith('processo/') || p.startsWith('continuidade/') ? 'ritual'
  : p.startsWith('docs/memorias/') ? 'report'
  : 'session_md';

const psql = (sql, entrada) => {
  const r = spawnSync('psql', [url, '-v', 'ON_ERROR_STOP=1', '-At', ...(sql ? ['-c', sql] : [])], { input: entrada, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error((r.stderr || '').split(url)[0].slice(0, 400));
  return r.stdout;
};

const jaTem = new Set(
  psql(`select path || '|' || content_hash from painel.continuity_docs where repo = '${repo.replace(/'/g, "''")}'`)
    .split('\n').filter(Boolean),
);
const novos = [];
let grandes = 0;
for (const p of arquivos) {
  const texto = readFileSync(path.join(raiz, p), 'utf8');
  if (texto.length > 200000) { grandes++; continue; }
  const hash = createHash('sha256').update(texto).digest('hex');
  if (!jaTem.has(`${p}|${hash}`)) novos.push({ p, texto, hash });
}
console.log(JSON.stringify({ repo, commit: sha.slice(0, 8), mds: arquivos.length, ja_espelhados: arquivos.length - novos.length - grandes, novos: novos.length, grandes_demais: grandes }));
if (seco || !novos.length) process.exit(0);

const q = (s) => `'${s.replace(/'/g, "''")}'`;
const LOTE = 40;
for (let i = 0; i < novos.length; i += LOTE) {
  const partes = novos.slice(i, i + LOTE).map(({ p, texto, hash }) => {
    let tag;
    do { tag = `m${randomBytes(6).toString('hex')}`; } while (texto.includes(`$${tag}$`));
    const resumo = (texto.split('\n').find((l) => l.trim()) || p).replace(/^#+\s*/, '').slice(0, 300);
    return `insert into painel.continuity_docs (repo, path, kind, commit_sha, content_hash, content_md, structured) values (${q(repo)}, ${q(p)}, ${q(tipo(p))}, ${q(sha)}, ${q(hash)}, $${tag}$${texto}$${tag}$, jsonb_build_object('summary', ${q(resumo)}, 'next_act', 'espelho do arquivo do repositório', 'source', 'espelhar_mds')) on conflict (repo, path, content_hash) do nothing;`;
  });
  psql(null, `begin;\n${partes.join('\n')}\ncommit;\n`);
}
console.log(JSON.stringify({ gravados: novos.length }));
