#!/usr/bin/env node
// Gera 04_recursos/links/videos-ux.md: todos os vídeos do YouTube estudados nos docs numerados, com título (o cabeçalho da ficha
// mais próximo acima do link), canal/data/duração (a linha do link) e a origem do conteúdo (marca de evidência).
// Rode no fim de cada rodada de vídeos. Também serve para checar repetição: um ID em dois docs aparece com os dois.
//
// Uso (na raiz):  node 04_recursos/ferramentas/gerar-lista-videos.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..', '..');
﻿const docsDir = join(raiz, '02_estudos');
const docs = [];
for (const tema of readdirSync(docsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) for (const f of readdirSync(join(docsDir, tema))) if (/^\d\d_.*\.md$/.test(f)) docs.push(join(tema, f));

const videos = new Map();

for (const f of docs) {
  const linhas = readFileSync(join(docsDir, f), 'utf8').split('\n');
  let titulo = '';
  for (const l of linhas) {
    if (/^#{3,4} /.test(l)) titulo = l.replace(/^#+\s*/, '');
    const m = l.match(/youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/);
    if (!m || l.startsWith('|')) continue; // tabelas-resumo repetem o link; vale a ficha
    const id = m[1];
    const meta = l.split('<')[0].replace(/[·\s]+$/, '').trim();
    const marca = l.match(/\*\*\[([^\]]+)\]\*\*/)?.[1] ?? '';
    const v = videos.get(id) ?? { id, titulo, meta, marca, docs: new Set() };
    v.docs.add(f.split(/[\\/]/).pop().slice(0, 2));
    videos.set(id, v);
  }
}

const esc = (s) => s.replaceAll('|', '\\|');
const hoje = new Date().toISOString().slice(0, 10);
const linhas = [...videos.values()].map(
  (v) => `| [${esc(v.titulo || v.id)}](https://www.youtube.com/watch?v=${v.id}) | ${esc(v.meta)} | ${esc(v.marca)} | ${[...v.docs].join(', ')} | — | não conferir |`,
);
writeFileSync(
  join(raiz, '04_recursos', 'links', 'videos-ux.md'),
  `# Links — vídeos de UX, design e front-end estudados

> **Gerado** por \`node 04_recursos/ferramentas/gerar-lista-videos.mjs\` em ${hoje} a partir das fichas dos docs numerados (não edite
> à mão). Total: **${linhas.length} vídeos**. A ficha de cada um (lições, citação, fonte) está no doc de origem.
> Status HTTP **não conferido** de propósito: o YouTube bloqueia pedidos em massa desta rede (METODO §7, \`IpBlocked\`).
> Antes de escolher um vídeo novo, procure o ID aqui para não repetir.

| Vídeo | Canal · data · duração | Origem do conteúdo | Doc de origem | Conferido em | Status |
|---|---|---|---|---|---|
${linhas.join('\n')}
`,
);
console.log(`04_recursos/links/videos-ux.md: ${linhas.length} vídeos`);
