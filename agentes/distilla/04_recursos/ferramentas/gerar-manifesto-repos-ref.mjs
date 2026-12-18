#!/usr/bin/env node
// Gera 05_terceiros/repos_ref/MANIFESTO.md: uma linha por clone de 05_terceiros/repos_ref/ com URL, commit, data, pastas do sparse,
// licença (SPDX lido do LICENSE ou do package.json) e os docs numerados da base que citam o clone.
// Os clones não entram no Git; este manifesto e 04_recursos/ferramentas/clonar-repos-ref.mjs bastam para reconstruí-los.
//
// Uso (na raiz do repositório):  node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs
// Sem dependências: Node 24 + git no PATH.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..', '..');
const pasta = join(raiz, '05_terceiros', 'repos_ref');

const git = (dir, ...args) => {
  try {
    return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
};

// Licença: primeiro o texto do LICENSE (o package.json às vezes diverge — armadilha do METODO §5), depois o package.json.
const assinaturas = [
  [/Functional Source License/i, 'FSL'],
  [/Commons Clause/i, 'Commons Clause'],
  [/GNU AFFERO GENERAL PUBLIC LICENSE/i, 'AGPL-3.0'],
  [/GNU LESSER GENERAL PUBLIC LICENSE/i, 'LGPL'],
  [/GNU GENERAL PUBLIC LICENSE/i, 'GPL'],
  [/Mozilla Public License,? (v\.|version )?2\.0/i, 'MPL-2.0'],
  [/Apache License[\s\S]{0,80}Version 2\.0/i, 'Apache-2.0'],
  [/Permission is hereby granted, free of charge/i, 'MIT'],
  [/Permission to use, copy, modify, and\/or distribute[\s\S]{0,200}provided that the above/i, 'ISC'],
  [/Permission to use, copy, modify, and\/or distribute/i, '0BSD'],
  [/Redistribution and use[\s\S]*Neither the name/i, 'BSD-3-Clause'],
  [/Redistribution and use in source and binary forms/i, 'BSD-2-Clause'],
  [/Open Government Licence/i, 'OGL-UK-3.0'],
  [/Creative Commons/i, 'CC'],
  [/This is free and unencumbered software/i, 'Unlicense'],
];

function licenca(dir) {
  const arquivos = readdirSync(dir).filter((f) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f));
  const achadas = new Set();
  for (const f of arquivos) {
    const texto = readFileSync(join(dir, f), 'utf8');
    for (const [re, id] of assinaturas) if (re.test(texto)) achadas.add(id);
  }
  // Textos que citam outras licenças sem adotá-las: a MPL menciona as GNU; AGPL/LGPL contêm "GNU GENERAL PUBLIC
  // LICENSE"; a BSD-3 contém a frase da BSD-2; a ISC contém a frase da 0BSD.
  if (achadas.has('MPL-2.0')) ['GPL', 'LGPL', 'AGPL-3.0'].forEach((x) => achadas.delete(x));
  if (achadas.has('AGPL-3.0') || achadas.has('LGPL')) achadas.delete('GPL');
  if (achadas.has('BSD-3-Clause')) achadas.delete('BSD-2-Clause');
  if (achadas.has('ISC')) achadas.delete('0BSD');
  // FSL citada dentro de um LICENSE MIT/Apache = parte do repositório sob FSL (caso do sentry-javascript).
  if (achadas.has('FSL') && achadas.size > 1) {
    achadas.delete('FSL');
    achadas.add('FSL em parte');
  }
  let pkg = '';
  const pj = join(dir, 'package.json');
  if (existsSync(pj)) {
    try {
      const l = JSON.parse(readFileSync(pj, 'utf8')).license;
      pkg = typeof l === 'string' ? l : l?.type ?? '';
    } catch {}
  }
  const doArquivo = [...achadas].join(' + ');
  if (doArquivo && pkg && pkg !== doArquivo) return `${doArquivo} (package.json: ${pkg})`;
  return doArquivo || (pkg ? `${pkg} (package.json)` : arquivos.length ? '? (LICENSE não reconhecido)' : 'nenhuma (sem LICENSE nem campo no package.json)');
}

﻿// Docs que citam o clone: busca "05_terceiros/repos_ref/<nome>" ou "`<nome>`" nos docs numerados (02_estudos/<tema>/) e nos tópicos.
const docs = [];
for (const tema of readdirSync(join(raiz, '02_estudos'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) for (const f of readdirSync(join(raiz, '02_estudos', tema))) if (/^\d\d_.*\.md$/.test(f)) docs.push({ id: f.slice(0, 2), texto: readFileSync(join(raiz, '02_estudos', tema, f), 'utf8') });
docs.sort((a, b) => a.id.localeCompare(b.id));
const topicos = readdirSync(join(raiz, '03_conhecimento', 'topicos'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ id: `t${f.slice(0, 2)}`, texto: readFileSync(join(raiz, '03_conhecimento', 'topicos', f), 'utf8') }));
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function citadoEm(nome) {
  // também "dono/nome" (ex.: "satnaing/astro-paper"), forma comum nas tabelas dos docs antigos
  const n = escapar(nome);
  const re = new RegExp(`05_terceiros/repos_ref/${n}(?![\\w.-])|\`${n}\`|[\\w-]+/${n}(?![\\w.-])`, 'i');
  return [...docs, ...topicos].filter((d) => re.test(d.texto)).map((d) => d.id).join(', ') || '—';
}

const linhas = [];
for (const nome of readdirSync(pasta).sort((a, b) => a.localeCompare(b))) {
  const dir = join(pasta, nome);
  if (!statSync(dir).isDirectory() || !existsSync(join(dir, '.git'))) continue;
  const url = git(dir, 'remote', 'get-url', 'origin');
  const [curto, data] = git(dir, 'log', '-1', '--format=%h %cs').split(' ');
  const sha = git(dir, 'rev-parse', 'HEAD');
  const sparse = git(dir, 'config', '--bool', 'core.sparseCheckout') === 'true'
    ? git(dir, 'sparse-checkout', 'list').split(/\r?\n/).filter(Boolean).join(' ')
    : '';
  linhas.push(`| \`${nome}\` | ${url} | \`${curto ?? ''}\` | ${data ?? ''} | ${sparse ? sparse.split(' ').map((s) => `\`${s}\``).join(' ') : '—'} | ${licenca(dir)} | ${citadoEm(nome)} | ${sha} |`);
}

const hoje = new Date().toISOString().slice(0, 10);
const md = `# repos_ref — manifesto dos clones de referência

> Gerado por \`04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs\` em ${hoje}. **Não edite à mão**: rode o script de novo depois
> de clonar ou atualizar algo. Os clones **não** entram no Git (cada um tem o próprio \`.git\` e a própria licença);
> para reconstruir a pasta numa máquina nova: \`node 04_recursos/ferramentas/clonar-repos-ref.mjs\` (ver \`05_terceiros/repos_ref/README.md\`).
>
> Colunas: **sparse** = pastas do \`git sparse-checkout list\` (— = clone raso inteiro); **licença** = SPDX lido do
> LICENSE (entre parênteses quando o \`package.json\` diz outra coisa; "nenhuma" = sem licença declarada, isto é,
> todos os direitos reservados ao autor — só estudo, nada copiado; "?" = texto não reconhecido, confira à mão);
> **citado em** = docs numerados (\`NN\`) e tópicos (\`tNN\`) que mencionam o clone; **sha** = commit exato do clone.

Total: **${linhas.length} clones**.

| Clone | URL | Commit | Data | Sparse | Licença | Citado em | sha |
|---|---|---|---|---|---|---|---|
${linhas.join('\n')}
`;
writeFileSync(join(pasta, 'MANIFESTO.md'), md.replace(/\r\n/g, '\n'));
console.log(`05_terceiros/repos_ref/MANIFESTO.md: ${linhas.length} clones`);
