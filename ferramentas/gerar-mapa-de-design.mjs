// Gera a malha de design a partir do cabeçalho YAML de design/conceitos/*.md (ver design/README.md).
//
// Saídas: design/mapa.md (conceito × artefato), design/indice-reverso.md (artefato → conceitos), design/grafo.json.
// Opções:
//   --conferir  falha (código 1) se algum caminho ligado não existir ou se algum tópico ficar sem conceito
//   --rodapes   grava/atualiza, no fim de cada topicos/NN-*.md, o bloco "Conceitos de design" entre marcadores
// Uso: node ferramentas/gerar-mapa-de-design.mjs [--conferir] [--rodapes]
// Só lê e escreve Markdown/JSON deste repositório; não usa rede nem dependências.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR_CONCEITOS = join(RAIZ, 'design', 'conceitos');
const ARGS = new Set(process.argv.slice(2));
// Tópicos que não tratam de design visual (o script não exige conceito para eles).
const TOPICOS_SEM_DESIGN = { '01': 'escolha de stack e renderização', '30': 'índice geral do repositório' };
const INICIO = '<!-- design:inicio (gerado por ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->';
const FIM = '<!-- design:fim -->';

// YAML mínimo do nosso cabeçalho: "chave: valor", "chave: [a, b]" e listas com "  - item".
function lerCabecalho(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const obj = {};
  let chaveLista = null;
  for (const linha of m[1].split(/\r?\n/)) {
    const item = linha.match(/^\s+-\s+(.*)$/);
    if (item && chaveLista) { obj[chaveLista].push(limpar(item[1])); continue; }
    const kv = linha.match(/^([a-z_]+):\s*(.*)$/);
    if (!kv) continue;
    const [, k, v] = kv;
    if (v === '') { obj[k] = []; chaveLista = k; continue; }
    chaveLista = null;
    obj[k] = v.startsWith('[') ? v.slice(1, -1).split(',').map(limpar).filter(Boolean) : limpar(v);
  }
  return obj;
}
const limpar = (s) => s.trim().replace(/^["']|["']$/g, '');
const dois = (n) => String(n).padStart(2, '0');

const topicos = readdirSync(join(RAIZ, 'topicos')).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
const docsRaiz = readdirSync(RAIZ).filter((f) => /^\d\d_.*\.md$/.test(f)).sort();
const acharTopico = (n) => topicos.find((f) => f.startsWith(dois(n) + '-'));
const acharDoc = (n) => docsRaiz.find((f) => f.startsWith(dois(n) + '_'));

const conceitos = readdirSync(DIR_CONCEITOS).filter((f) => f.endsWith('.md')).sort().map((arquivo) => {
  const c = lerCabecalho(readFileSync(join(DIR_CONCEITOS, arquivo), 'utf8')) || {};
  return { arquivo, ...c };
});
const ids = new Set(conceitos.map((c) => c.id));
const problemas = [];
const reverso = { topico: {}, doc: {}, repo: {}, vm: {}, ferramenta: {}, toolkit: {} };
const arestas = [];
const liga = (tipo, chave, c, caminho) => {
  (reverso[tipo][chave] ??= { caminho, conceitos: [] }).conceitos.push(c);
  arestas.push({ de: c.id, para: `${tipo}:${chave}` });
};

for (const c of conceitos) {
  if (!c.id) { problemas.push(`${c.arquivo}: sem id no cabeçalho`); continue; }
  for (const n of c.topicos || []) {
    const f = acharTopico(n);
    if (!f) problemas.push(`${c.arquivo}: tópico ${n} não existe`); else liga('topico', f, c, `topicos/${f}`);
  }
  for (const n of c.docs || []) {
    const f = acharDoc(n);
    if (!f) problemas.push(`${c.arquivo}: doc ${n} não existe na raiz (ainda?)`); else liga('doc', f, c, f);
  }
  for (const r of c.repos || []) {
    if (!existsSync(join(RAIZ, 'repos_ref', r))) problemas.push(`${c.arquivo}: repos_ref/${r} não existe`);
    liga('repo', r, c, `repos_ref/${r}`);
  }
  for (const r of c.vm || []) liga('vm', r, c, `https://github.com/${r}`);
  for (const f of c.ferramentas || []) {
    if (!existsSync(join(RAIZ, 'ferramentas', f))) problemas.push(`${c.arquivo}: ferramentas/${f} não existe`);
    liga('ferramenta', f, c, `ferramentas/${f}`);
  }
  for (const t of c.toolkits || []) {
    if (!existsSync(join(RAIZ, 'toolkits', t))) problemas.push(`${c.arquivo}: toolkits/${t} não existe`);
    liga('toolkit', t, c, `toolkits/${t}`);
  }
  for (const v of c.conceitos || []) {
    if (!ids.has(v)) problemas.push(`${c.arquivo}: conceito vizinho "${v}" não existe`);
    else arestas.push({ de: c.id, para: `conceito:${v}` });
  }
}
const semConceito = topicos.filter((f) => !reverso.topico[f] && !TOPICOS_SEM_DESIGN[f.slice(0, 2)]);
for (const f of semConceito) problemas.push(`topicos/${f}: nenhum conceito de design aponta para ele`);

// ---------- design/mapa.md ----------
const lnk = (c, base = '') => `[${c.titulo.replace(/\s*\(.*\)$/, '')}](${base}conceitos/${c.arquivo})`;
const lista = (xs) => (xs && xs.length ? xs.join(', ') : '—');
let mapa = `# Mapa da malha de design (gerado)\n\n> Gerado por \`node ferramentas/gerar-mapa-de-design.mjs\` em ${new Date().toISOString().slice(0, 10)}. `
  + `Não edite à mão: mude o cabeçalho YAML do conceito e rode de novo.\n\n`
  + `| Conceito | Família | Tópicos | Docs | Repos (local) | Repos (VM, doc 33) | Ferramentas | Toolkits | Vizinhos |\n|---|---|---|---|---|---|---|---|---|\n`;
for (const c of conceitos) {
  mapa += `| ${lnk(c)} | ${c.familia || '—'} | ${lista(c.topicos)} | ${lista(c.docs)} | ${(c.repos || []).length} | ${(c.vm || []).length} | ${lista(c.ferramentas)} | ${lista(c.toolkits)} | ${lista(c.conceitos)} |\n`;
}
mapa += `\n**Totais:** ${conceitos.length} conceitos · ${Object.keys(reverso.topico).length}/${topicos.length} tópicos ligados `
  + `(fora do escopo de design: ${Object.entries(TOPICOS_SEM_DESIGN).map(([n, m]) => `${n} — ${m}`).join('; ')}) · `
  + `${Object.keys(reverso.doc).length} docs · ${Object.keys(reverso.repo).length} repositórios locais · ${Object.keys(reverso.vm).length} estudados na VM · `
  + `${Object.keys(reverso.ferramenta).length} ferramentas · ${Object.keys(reverso.toolkit).length} toolkits · ${arestas.length} ligações.\n`;
if (problemas.length) mapa += `\n## Pendências da última geração\n\n${problemas.map((p) => `- ${p}`).join('\n')}\n`;
writeFileSync(join(RAIZ, 'design', 'mapa.md'), mapa);

// ---------- design/indice-reverso.md ----------
const titulosSecao = { topico: 'Tópicos', doc: 'Docs de estudo', repo: 'Repositórios clonados (repos_ref/)', vm: 'Repositórios estudados na VM (doc 33)', ferramenta: 'Ferramentas', toolkit: 'Toolkits' };
let rev = `# Índice reverso: artefato → conceitos de design (gerado)\n\n> Gerado por \`node ferramentas/gerar-mapa-de-design.mjs\`. Use para saber que conceitos um tópico, repositório ou `
  + `ferramenta serve. Caminhos relativos a esta pasta.\n`;
for (const [tipo, titulo] of Object.entries(titulosSecao)) {
  rev += `\n## ${titulo}\n\n| Artefato | Conceitos |\n|---|---|\n`;
  for (const k of Object.keys(reverso[tipo]).sort()) {
    const { caminho, conceitos: cs } = reverso[tipo][k];
    const alvo = caminho.startsWith('http') ? caminho : `../${caminho}`;
    rev += `| [${k}](${alvo}) | ${cs.map((c) => lnk(c)).join(' · ')} |\n`;
  }
}
writeFileSync(join(RAIZ, 'design', 'indice-reverso.md'), rev);

// ---------- design/grafo.json ----------
writeFileSync(join(RAIZ, 'design', 'grafo.json'), JSON.stringify({
  gerado_em: new Date().toISOString(),
  conceitos: conceitos.map(({ arquivo, id, titulo, familia, fontes }) => ({ id, titulo, familia, arquivo: `design/conceitos/${arquivo}`, fontes })),
  artefatos: Object.fromEntries(Object.entries(reverso).map(([t, o]) => [t, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { caminho: v.caminho, conceitos: v.conceitos.map((c) => c.id) }]))])),
  arestas,
}, null, 1));

// ---------- rodapés nos tópicos ----------
if (ARGS.has('--rodapes')) {
  for (const f of topicos) {
    const p = join(RAIZ, 'topicos', f);
    let t = readFileSync(p, 'utf8');
    const cs = reverso.topico[f]?.conceitos || [];
    const motivo = TOPICOS_SEM_DESIGN[f.slice(0, 2)];
    const corpo = cs.length
      ? cs.map((c) => `- [${c.titulo}](../design/conceitos/${c.arquivo})`).join('\n')
      : `- Fora do escopo de design visual (${motivo || 'sem ligação'}). Mapa completo: [design/](../design/README.md).`;
    const bloco = `${INICIO}\n## Conceitos de design\n\nO que este tópico realiza em termos de design gráfico (malha em [design/](../design/README.md)):\n\n${corpo}\n${FIM}`;
    t = t.includes(INICIO) ? t.replace(new RegExp(`${INICIO.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${FIM}`), bloco) : `${t.trimEnd()}\n\n${bloco}\n`;
    writeFileSync(p, t);
  }
}

console.log(`conceitos: ${conceitos.length} · tópicos ligados: ${Object.keys(reverso.topico).length}/${topicos.length} · ligações: ${arestas.length} · pendências: ${problemas.length}`);
for (const p of problemas) console.log('  - ' + p);
if (ARGS.has('--conferir') && problemas.length) process.exit(1);
