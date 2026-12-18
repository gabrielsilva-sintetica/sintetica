#!/usr/bin/env node
// Reconstrói 05_terceiros/repos_ref/ a partir de 05_terceiros/repos_ref/MANIFESTO.md: clone raso (e sparse quando o manifesto lista pastas),
// opcionalmente no commit exato da coluna "sha". Pula o que já existe.
//
// Uso (na raiz do repositório):
//   node 04_recursos/ferramentas/clonar-repos-ref.mjs                 # todos, na ponta do branch padrão
//   node 04_recursos/ferramentas/clonar-repos-ref.mjs --fixar         # todos, no commit exato do manifesto
//   node 04_recursos/ferramentas/clonar-repos-ref.mjs lenis shadcn-ui # só estes
// Sem dependências: Node 24 + git no PATH. Só baixa de URLs que já estão no manifesto (revise-o antes de rodar).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..', '..');
const pasta = join(raiz, '05_terceiros', 'repos_ref');
const args = process.argv.slice(2);
const fixar = args.includes('--fixar');
const so = new Set(args.filter((a) => !a.startsWith('--')));

const git = (...a) => execFileSync('git', a, { stdio: 'inherit' });

const linhas = readFileSync(join(pasta, 'MANIFESTO.md'), 'utf8')
  .split('\n')
  .filter((l) => l.startsWith('| `'));

let feitos = 0;
for (const l of linhas) {
  const c = l.split('|').map((s) => s.trim());
  const nome = c[1].replaceAll('`', '');
  const url = c[2];
  const sparse = c[5] === '—' ? [] : c[5].split(' ').map((s) => s.replaceAll('`', '')).filter(Boolean);
  const sha = c[8];
  if (so.size && !so.has(nome)) continue;
  const destino = join(pasta, nome);
  if (existsSync(destino)) {
    console.log(`já existe: ${nome}`);
    continue;
  }
  if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/.test(url)) {
    console.log(`pulado (URL fora do padrão github.com, confira à mão): ${nome} ${url}`);
    continue;
  }
  console.log(`clonando ${nome}…`);
  git('clone', '-q', '--depth', '1', '--filter=blob:none', ...(sparse.length ? ['--sparse'] : []), url, destino);
  if (sparse.length) git('-C', destino, 'sparse-checkout', 'set', ...sparse);
  if (fixar && /^[0-9a-f]{40}$/.test(sha)) {
    git('-C', destino, 'fetch', '-q', '--depth', '1', 'origin', sha);
    git('-C', destino, 'checkout', '-q', sha);
  }
  feitos++;
}
console.log(`${feitos} clonado(s).`);
