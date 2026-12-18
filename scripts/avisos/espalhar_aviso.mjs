#!/usr/bin/env node
// Espalha o aviso do método do Gabriel nos MDs do repositório (processo/08).
// Uso: node scripts/avisos/espalhar_aviso.mjs [--checar] [--listar]
// Idempotente: o bloco fica entre marcadores e é atualizado, nunca duplicado.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FONTE = 'docs/integracoes/aviso-do-metodo.txt';
const METODO = 'processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md';
const COMPLETO = 'processo/09_METODO_COMPLETO_DE_EFICIENCIA.md';
const INI = '<!-- aviso-do-metodo -->';
const FIM = '<!-- /aviso-do-metodo -->';
const ENTRADAS = [
  'CLAUDE.md', 'README.md', 'processo/00_INDICE.md', 'processo/04_RITUAL_DE_SESSAO.md',
  'a2a/00_LEIA_PRIMEIRO.md', 'processo/base_standard_rituals_v2/templates/MD_EXECUCAO_BRANCH.md',
  'docs/ambiente/ENV_E_CHAVES.md',
];
// Fora: pastas de outras frentes, geradas, e recursos de build sem código nosso.
const FORA = /^(agentes|services|supabase|\.claude)(\/|$)|(^|\/)(node_modules|\.next|dist|target|res|wrapper)(\/|$)|\.json$/;

const args = process.argv.slice(2);
const checar = args.includes('--checar');
const listar = args.includes('--listar');

const ler = (rel) => readFileSync(path.join(RAIZ, rel), 'utf8');

function bloco(rel) {
  const dir = path.posix.dirname(rel);
  const link = path.posix.relative(dir, METODO) || METODO;
  const linhas = ler(FONTE).replace(/\r/g, '').split('\n').filter(Boolean);
  const cab = linhas[0].replace(METODO, `[${METODO}](${link})`);
  const l7 = linhas.find((l) => l.includes(COMPLETO));
  const fim = l7 ? [l7.replace(COMPLETO, `[${COMPLETO}](${path.posix.relative(dir, COMPLETO) || COMPLETO})`)] : [];
  const l6a = linhas.filter((l) => /^6a./.test(l));
  return [INI, ...[cab, ...linhas.slice(1, 4), ...l6a, ...fim].map((l) => `> ${l}`), FIM].join('\n');
}

function elegiveis() {
  const arqs = execSync('git ls-files -co --exclude-standard', { cwd: RAIZ, maxBuffer: 1 << 29 })
    .toString().split('\n').filter((f) => f && !FORA.test(f) && existsSync(path.join(RAIZ, f)));
  const dirs = new Map();
  for (const f of arqs) {
    const d = path.posix.dirname(f);
    if (!dirs.has(d)) dirs.set(d, []);
    dirs.get(d).push(path.posix.basename(f));
  }
  const alvos = new Map(); // rel -> {criar, dir, nomes}
  for (const [d, nomes] of dirs) {
    const mds = nomes.filter((n) => /\.md$/i.test(n)).sort();
    const pre = mds.includes('README.md') ? 'README.md' : mds.find((n) => /^00_/.test(n));
    const rel = path.posix.join(d, pre || 'README.md');
    alvos.set(rel, { criar: !pre, dir: d, nomes });
  }
  for (const e of ENTRADAS) if (existsSync(path.join(RAIZ, e)) && !alvos.has(e)) alvos.set(e, { criar: false });
  return alvos;
}

function inserir(texto, b) {
  const eol = texto.includes('\r\n') ? '\r\n' : '\n';
  const t = texto.replace(/\r\n/g, '\n');
  const i = t.indexOf(INI), j = t.indexOf(FIM);
  let r;
  if (i >= 0 && j > i) r = t.slice(0, i) + b + t.slice(j + FIM.length);
  else {
    const ls = t.split('\n');
    let k = 0;
    if (ls[0] === '---') { const f = ls.indexOf('---', 1); k = f >= 0 ? f + 1 : 0; }
    const h = ls.findIndex((l, n) => n >= k && /^# /.test(l));
    const pos = h >= 0 ? h + 1 : k;
    ls.splice(pos, 0, '', b, '');
    r = ls.join('\n').replace(/\n{3,}(<!-- aviso-do-metodo -->)/, '\n\n$1').replace(/(<!-- \/aviso-do-metodo -->)\n{3,}/, '$1\n\n');
  }
  return r.replace(/\n/g, eol);
}

function novoReadme(rel, info) {
  const nome = info.dir === '.' ? 'raiz' : info.dir;
  const itens = info.nomes.filter((n) => n !== 'README.md').map((n) => `- \`${n}\``).join('\n');
  return `# ${nome}\n\nArquivos desta pasta (R3):\n\n${itens || '- (sem outros arquivos)'}\n\nConexões: nenhuma própria; as do projeto estão em \`docs/ambiente/MAPA_DAS_CONEXOES.md\`.\n`;
}

const alvos = elegiveis();
if (listar) { console.log([...alvos.keys()].sort().join('\n')); process.exit(0); }

let ok = 0, faltam = [], mudou = 0, criados = 0;
for (const [rel, info] of [...alvos].sort()) {
  const abs = path.join(RAIZ, rel);
  const b = bloco(rel);
  const existe = existsSync(abs);
  const atual = existe ? readFileSync(abs, 'utf8') : null;
  const alvo = existe ? inserir(atual, b) : null;
  if (existe && alvo === atual) { ok++; continue; }
  if (checar) { faltam.push(rel); continue; }
  if (!existe) {
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, inserir(novoReadme(rel, info), b));
    criados++;
  } else { writeFileSync(abs, alvo); mudou++; }
}
if (checar) {
  console.log(`MDs elegíveis: ${alvos.size}; com o aviso em dia: ${ok}; faltando: ${faltam.length}`);
  faltam.forEach((f) => console.log('  falta: ' + f));
  process.exit(faltam.length ? 1 : 0);
}
console.log(`MDs elegíveis: ${alvos.size}; já em dia: ${ok}; atualizados: ${mudou}; criados: ${criados}`);
