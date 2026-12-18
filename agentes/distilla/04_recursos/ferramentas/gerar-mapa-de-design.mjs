// Gera o índice de conceitos a partir do cabeçalho YAML de 03_conhecimento/design/conceitos/*.md (ver 03_conhecimento/design/README.md e
// 03_conhecimento/design/modelo-de-conceito.md).
//
// Saídas: 03_conhecimento/design/mapa.md (conceito × artefato, por família), 03_conhecimento/design/indice-reverso.md (artefato → conceitos),
// 03_conhecimento/design/grafo.json (para agentes), tabela de conceitos do 03_conhecimento/design/README.md, seção "Ligações (gerado)" de cada conceito
// e rodapé "Conceitos do índice" em cada 03_conhecimento/topicos/NN-*.md e NN_*.md (com --rodapes). Tudo entre marcadores.
// Opções:
//   --conferir  falha (código 1) se houver PENDÊNCIA: caminho ligado que não existe, família ou estado inválido,
//               campo ou seção obrigatória faltando, conceito vizinho inexistente, tópico sem conceito
//   --estrito   falha também com LACUNAS: artefato sem conceito (doc, ferramenta, toolkit, kit, clone) e vizinho
//               que não liga de volta (a frente F do índice deixa isto em zero)
//   --rodapes   grava/atualiza o rodapé "Conceitos do índice" em tópicos e docs
//   --seco      confere e relata sem gravar nada
// Uso: node 04_recursos/ferramentas/gerar-mapa-de-design.mjs [--conferir] [--estrito] [--rodapes] [--seco]
// Só lê e escreve Markdown/JSON deste repositório; não usa rede nem dependências. Clones são conferidos contra
// 05_terceiros/repos_ref/MANIFESTO.md (funciona em máquina sem os clones).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR_CONCEITOS = join(RAIZ, '03_conhecimento', 'design', 'conceitos');
const ARGS = new Set(process.argv.slice(2));
const SECO = ARGS.has('--seco');

// As 8 famílias do índice (MANIFESTO §2), na ordem de leitura. `frente` = quem cria os conceitos que faltam.
const FAMILIAS = {
  grafico: { nome: 'Design gráfico', frente: 'A (pronta)' },
  layout: { nome: 'Layout e composição de página', frente: 'B' },
  ux: { nome: 'UX design', frente: 'C' },
  qualidade: { nome: 'Qualidade e performance de front-end', frente: 'B' },
  marca: { nome: 'Branding', frente: 'E' },
  copy: { nome: 'Copywriting aplicado', frente: 'D' },
  conversao: { nome: 'Conversão e posicionamento', frente: 'D' },
  processo: { nome: 'Processo (transversal)', frente: 'E' },
};
const ESTADOS = ['rascunho', 'pronto'];
const CAMPOS = ['id', 'titulo', 'familia', 'grupo', 'pergunta', 'estado', 'revisado', 'fontes', 'medidas'];
// Seções fixas do corpo (prefixo do título "## "); "Ligações (gerado)" é deste script. "Evidência de mercado" é
// obrigatória desde a auditoria de 2026-10-27 (pode declarar lacuna).
const SECOES = ['Em uma frase', 'Quando importa', 'O que a evidência diz', 'Regras de decisão', 'Como vira interface',
  'Tokens e componentes', 'Piso técnico', 'Evidência de mercado', 'Como medir', 'Treino', 'Tensões e erros comuns', 'Onde aplicar'];
// Datas e critério de "pronto" (03_conhecimento/design/modelo-de-conceito.md).
const DATA = /\d{4}-\d{2}-\d{2}/;
const MARCA_EVID = /\[(LIDO|MEDIDO|OBSERVADO|TRANSCRIÇÃO OFICIAL|SEM TRANSCRIÇÃO|ESTIMADO|NÃO CONFIRMADO|INFERÊNCIA|SEM VISUAL)([^\]]*)\]/g;
// Limiar: sobra número ou comparador (≤ ≥ < > =) depois de tirar código, links e números que só referenciam
// ("doc 33", "tópico 16", "§3.3", "WCAG 1.4.3", "conceito 08", códigos C08/S06).
const SEM_REFERENCIAS = (l) => l.replace(/`[^`]*`/g, '').replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, '')
  .replace(/\d{4}-\d{2}-\d{2}/g, '').replace(/\b(19|20)\d{2}\b/g, '')
  .replace(/\b(docs?|t[óo]picos?|conceitos?|passos?|WCAG|cap\.)\s*[\d.,e ]*\d/gi, '').replace(/§\s*[\d.]+/g, '').replace(/\b[CS]\d+\b/g, '').replace(/→/g, '');
const LIMIAR = { test: (l) => /\d|[≤≥<>=]/.test(SEM_REFERENCIAS(l)) };
// Fonte citada na própria regra (o YAML `fontes` traz a data).
const FONTE_NA_REGRA = /doc \d+|docs \d+|t[óo]pico \d+|BCcampus|Butterick|WCAG|Primer|Cloudscape|Google|MDN|Next\.js|Astro|Ström-Awn|llmstxt|SmoothUI|daisyUI|Nuxt UI|Chakra|NN\/g|Atlassian|Carbon|GOV\.UK|Apple HIG|web\.dev|Shape Up|medi(do|ção)|\[(LIDO|MEDIDO|OBSERVADO)/;
const secao = (texto, prefixo) => (texto.split(/^## /m).find((s) => s.startsWith(prefixo)) || '');
// Artefatos que não pedem conceito, com motivo. Tópico 01 sai daqui na frente B (fronteira cliente/servidor).
const EXCECOES = {
  topico: { '30': 'índice geral do repositório' },
  ferramenta: { 'README.md': 'índice da pasta', 'gerar-mapa-de-design.mjs': 'gerador deste índice', 'conferir-indices.mjs': 'conferidor dos índices de pasta' },
  toolkit: { 'README.md': 'índice da pasta' },
  starter_kit: { 'TESTADO.md': 'registro de teste', 'README.md': 'índice da pasta' },
};
const MARCA = (nome) => [`<!-- ${nome}:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->`, `<!-- ${nome}:fim -->`];
const [RODAPE_INI, RODAPE_FIM] = MARCA('indice');
const [LIG_INI, LIG_FIM] = MARCA('ligacoes');
const [TAB_INI, TAB_FIM] = MARCA('conceitos');
const LEGADO = /<!-- design:inicio[^>]*-->[\s\S]*?<!-- design:fim -->/; // rodapé antigo (até 2026-10-27)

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
const ler = (p) => readFileSync(p, 'utf8');
const gravados = [];
function grava(p, texto) {
  if (existsSync(p) && ler(p) === texto) return;
  gravados.push(p.slice(RAIZ.length + 1));
  if (!SECO) writeFileSync(p, texto);
}
// Troca o bloco entre marcadores (ou o acrescenta no fim).
function comBloco(texto, ini, fim, bloco, legado) {
  const re = new RegExp(`${ini.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${fim}`);
  if (re.test(texto)) return texto.replace(re, bloco);
  if (legado && legado.test(texto)) return texto.replace(legado, bloco);
  return `${texto.trimEnd()}\n\n${bloco}\n`;
}

// ---------- inventário do repositório ----------
const topicos = readdirSync(join(RAIZ, '03_conhecimento', 'topicos')).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
// Docs numerados moram em 02_estudos/<tema>/NN_*.md (reorganização 2026-12-17); o mapa guarda o caminho de cada um.
const docsPath = new Map();
for (const sub of readdirSync(join(RAIZ, '02_estudos'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort())
  for (const f of readdirSync(join(RAIZ, '02_estudos', sub)).filter((f) => /^\d\d_.*\.md$/.test(f)).sort()) docsPath.set(f, `02_estudos/${sub}/${f}`);
const docsRaiz = [...docsPath.keys()].sort();
const acharTopico = (n) => topicos.find((f) => f.startsWith(dois(n) + '-'));
const acharDoc = (n) => docsRaiz.find((f) => f.startsWith(dois(n) + '_'));
const GRUPO = { ferramentas: '04_recursos/ferramentas', toolkits: '04_recursos/toolkits', starter_kit: '04_recursos/starter_kit', links: '04_recursos/links', mcp: '04_recursos/mcp', cli: '04_recursos/cli', apis: '04_recursos/apis', topicos: '03_conhecimento/topicos', design: '03_conhecimento/design' };
const listar = (pasta) => readdirSync(join(RAIZ, ...(GRUPO[pasta] || pasta).split('/'))).filter((f) => !f.startsWith('.') && f !== 'INDICE.md').sort();
const clones = Object.fromEntries([...ler(join(RAIZ, '05_terceiros', 'repos_ref', 'MANIFESTO.md')).matchAll(/^\| `([^`]+)` \| (\S+?)(?:\.git)? \|/gm)].map((m) => [m[1], m[2]]));
const catalogoMcp = ler(join(RAIZ, '04_recursos', 'mcp', 'catalogo.md'));

// ---------- conceitos ----------
const conceitos = readdirSync(DIR_CONCEITOS).filter((f) => /^\d\d-.*\.md$/.test(f)).sort().map((arquivo) => {
  const texto = ler(join(DIR_CONCEITOS, arquivo));
  return { arquivo, texto, ...(lerCabecalho(texto) || {}) };
});
const porId = Object.fromEntries(conceitos.map((c) => [c.id, c]));
const problemas = [];
const lacunas = [];
const TIPOS = ['topico', 'doc', 'repo', 'vm', 'ferramenta', 'toolkit', 'starter_kit', 'link', 'mcp'];
const reverso = Object.fromEntries(TIPOS.map((t) => [t, {}]));
const arestas = [];
const liga = (tipo, chave, c, caminho) => {
  (reverso[tipo][chave] ??= { caminho, conceitos: [] }).conceitos.push(c);
  arestas.push({ de: c.id, para: `${tipo}:${chave}`, tipo: 'artefato' });
};
const ids = new Set();

for (const c of conceitos) {
  const onde = c.arquivo;
  if (!c.id) { problemas.push(`${onde}: sem id no cabeçalho`); continue; }
  if (ids.has(c.id)) problemas.push(`${onde}: id "${c.id}" repetido`);
  ids.add(c.id);
  for (const k of CAMPOS) if (c[k] === undefined || (Array.isArray(c[k]) && !c[k].length)) problemas.push(`${onde}: campo "${k}" vazio ou ausente`);
  if (c.familia && !FAMILIAS[c.familia]) problemas.push(`${onde}: família "${c.familia}" fora da lista (${Object.keys(FAMILIAS).join(', ')})`);
  if (c.estado && !ESTADOS.includes(c.estado)) problemas.push(`${onde}: estado "${c.estado}" (use ${ESTADOS.join(' ou ')})`);
  for (const m of c.medidas || []) if (m.split('|').length < 2) problemas.push(`${onde}: medida sem "| ferramenta": "${m}"`);
  const titulos = [...c.texto.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  for (const s of SECOES) if (!titulos.some((t) => t.startsWith(s))) problemas.push(`${onde}: falta a seção "## ${s}…"`);

  for (const n of c.topicos || []) {
    const f = acharTopico(n);
    if (!f) problemas.push(`${onde}: tópico ${n} não existe`); else liga('topico', f, c, `03_conhecimento/topicos/${f}`);
  }
  for (const n of c.docs || []) {
    const f = acharDoc(n);
    if (!f) problemas.push(`${onde}: doc ${n} não existe na raiz`); else liga('doc', f, c, docsPath.get(f));
  }
  for (const r of c.repos || []) {
    if (!clones[r]) problemas.push(`${onde}: clone "${r}" não está em 05_terceiros/repos_ref/MANIFESTO.md`);
    liga('repo', r, c, clones[r] || `05_terceiros/repos_ref/${r}`);
  }
  for (const r of c.vm || []) liga('vm', r, c, `https://github.com/${r}`);
  for (const f of c.ferramentas || []) {
    if (!existsSync(join(RAIZ, '04_recursos', 'ferramentas', f))) problemas.push(`${onde}: 04_recursos/ferramentas/${f} não existe`);
    liga('ferramenta', f, c, `04_recursos/ferramentas/${f}`);
  }
  for (const t of c.toolkits || []) {
    if (!existsSync(join(RAIZ, '04_recursos', 'toolkits', t))) problemas.push(`${onde}: 04_recursos/toolkits/${t} não existe`);
    liga('toolkit', t, c, `04_recursos/toolkits/${t}`);
  }
  for (const k of c.starter_kit || []) {
    if (!existsSync(join(RAIZ, '04_recursos', 'starter_kit', k))) problemas.push(`${onde}: 04_recursos/starter_kit/${k} não existe`);
    liga('starter_kit', k, c, `04_recursos/starter_kit/${k}`);
  }
  for (const l of c.links || []) {
    if (!existsSync(join(RAIZ, '04_recursos', 'links', l))) problemas.push(`${onde}: 04_recursos/links/${l} não existe`);
    liga('link', l, c, `04_recursos/links/${l}`);
  }
  for (const m of c.mcp || []) {
    if (!catalogoMcp.includes(m)) problemas.push(`${onde}: MCP "${m}" não está em 04_recursos/mcp/catalogo.md`);
    liga('mcp', m, c, '04_recursos/mcp/catalogo.md');
  }
}
// Vizinhos e tensões (depois de conhecer todos os ids).
for (const c of conceitos.filter((x) => x.id)) {
  for (const [campo, tipo] of [['conceitos', 'vizinho'], ['tensoes', 'tensao']]) {
    for (const v of c[campo] || []) {
      if (!porId[v]) { problemas.push(`${c.arquivo}: conceito em "${campo}" "${v}" não existe`); continue; }
      arestas.push({ de: c.id, para: `conceito:${v}`, tipo });
      if (campo === 'conceitos' && !(porId[v].conceitos || []).includes(c.id)) lacunas.push(`vizinho sem volta: ${c.id} → ${v}`);
    }
  }
  for (const f of c.fontes || []) if (!/— \d{4}-\d{2}-\d{2}$/.test(f)) problemas.push(`${c.arquivo}: fonte sem data no fim ("— AAAA-MM-DD"): "${f}"`);
  for (const m of c.texto.matchAll(MARCA_EVID)) if (!DATA.test(m[2])) problemas.push(`${c.arquivo}: marca sem data: "${m[0].slice(0, 60)}"`);
  if (c.estado === 'pronto') {
    const artefatos = ['topicos', 'docs', 'repos', 'ferramentas', 'toolkits', 'starter_kit'].reduce((s, k) => s + (c[k] || []).length, 0);
    if (!artefatos) problemas.push(`${c.arquivo}: "pronto" sem nenhum artefato do repositório`);
    // Uma regra = um item de lista com as linhas de continuação (recuadas) juntadas.
    // Uma regra = item de lista (com as linhas de continuação juntadas) ou linha de tabela (sem cabeçalho e separador).
    const corpoRegras = secao(c.texto, 'Regras de decisão');
    const itens = corpoRegras.split(/\n(?=[-\d|])/).filter((l) => /^[-\d]/.test(l)).map((l) => l.replace(/\n\s+/g, ' '));
    const linhasTab = corpoRegras.split('\n').filter((l) => /^\|/.test(l) && !/^\|[\s|:-]+\|$/.test(l)).slice(1);
    const regras = [...itens, ...linhasTab];
    // Regra apoiada só em exemplo visual não visto ou em número não confirmado não conta (regra de vídeo, auditoria 2).
    if (!regras.some((l) => LIMIAR.test(l) && FONTE_NA_REGRA.test(l) && !/\[(SEM VISUAL|NÃO CONFIRMADO)/.test(l))) problemas.push(`${c.arquivo}: "pronto" sem regra de decisão com limiar (número ou comparador) e fonte citada — rebaixe para rascunho`);
  }
}
// Cobertura: tópicos sem conceito são pendência; o resto é lacuna (a frente F zera).
for (const f of topicos) if (!reverso.topico[f] && !EXCECOES.topico[f.slice(0, 2)]) problemas.push(`03_conhecimento/topicos/${f}: nenhum conceito aponta para ele`);
const orfaos = {
  doc: docsRaiz.filter((f) => !reverso.doc[f]),
  ferramenta: listar('ferramentas').filter((f) => !reverso.ferramenta[f] && !EXCECOES.ferramenta[f]),
  toolkit: listar('toolkits').filter((f) => !reverso.toolkit[f] && !EXCECOES.toolkit[f]),
  starter_kit: listar('starter_kit').filter((f) => !reverso.starter_kit[f] && !EXCECOES.starter_kit[f]),
  repo: Object.keys(clones).filter((r) => !reverso.repo[r]),
};
for (const [tipo, xs] of Object.entries(orfaos)) if (xs.length) lacunas.push(`${tipo} sem conceito (${xs.length}): ${xs.join(', ')}`);
if (!ler(join(RAIZ, '03_conhecimento', 'design', 'README.md')).includes(TAB_INI)) problemas.push('03_conhecimento/design/README.md: faltam os marcadores da tabela de conceitos');

// ---------- ajudantes de saída ----------
const nomeCurto = (c) => c.titulo.replace(/\s*\(.*\)$/, '');
const lnk = (c, base = '') => `[${nomeCurto(c)}](${base}conceitos/${c.arquivo})`;
const lista = (xs) => (xs && xs.length ? xs.join(', ') : '—');
const num = (c) => c.arquivo.slice(0, 2);
const daFamilia = (f) => conceitos.filter((c) => c.familia === f);
const hoje = new Date().toISOString().slice(0, 10);

// ---------- 03_conhecimento/design/mapa.md ----------
let mapa = `# Mapa do índice de conceitos (gerado)\n\n> Gerado por \`node 04_recursos/ferramentas/gerar-mapa-de-design.mjs\` em ${hoje}. `
  + `Não edite à mão: mude o cabeçalho YAML do conceito e rode de novo.\n`;
for (const [f, meta] of Object.entries(FAMILIAS)) {
  const cs = daFamilia(f);
  mapa += `\n## ${meta.nome} (\`${f}\`) — ${cs.length} conceito(s)\n\n`;
  if (!cs.length) { mapa += `A criar na frente ${meta.frente}.\n`; continue; }
  mapa += `| # | Conceito | Grupo | Estado | Tópicos | Docs | Clones | VM | Ferramentas | Toolkits | Kits · links · MCP | Vizinhos |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const c of cs) {
    const extra = [...(c.starter_kit || []), ...(c.links || []), ...(c.mcp || [])];
    mapa += `| ${num(c)} | ${lnk(c)} | ${c.grupo || '—'} | ${c.estado || '—'} | ${lista(c.topicos)} | ${lista(c.docs)} | ${(c.repos || []).length} | ${(c.vm || []).length} | ${lista(c.ferramentas)} | ${lista(c.toolkits)} | ${lista(extra)} | ${lista(c.conceitos)} |\n`;
  }
}
const total = (t) => Object.keys(reverso[t]).length;
mapa += `\n**Totais:** ${conceitos.length} conceitos · ${total('topico')}/${topicos.length} tópicos · ${total('doc')}/${docsRaiz.length} docs · `
  + `${total('repo')}/${Object.keys(clones).length} clones · ${total('vm')} estudados na VM · ${total('ferramenta')} ferramentas · `
  + `${total('toolkit')} toolkits · ${total('starter_kit')} kits de partida · ${total('link')} arquivos de links · ${total('mcp')} MCPs · ${arestas.length} ligações.\n`
  + `Exceções declaradas: ${Object.entries(EXCECOES).flatMap(([t, o]) => Object.entries(o).map(([k, m]) => `${t} ${k} (${m})`)).join('; ')}.\n`;
mapa += `\n## Pendências (bloqueiam o commit)\n\n${problemas.length ? problemas.map((p) => `- ${p}`).join('\n') : 'Nenhuma.'}\n`;
mapa += `\n## Lacunas (a frente F zera; \`--estrito\` falha com elas)\n\n${lacunas.length ? lacunas.map((p) => `- ${p}`).join('\n') : 'Nenhuma.'}\n`;
grava(join(RAIZ, '03_conhecimento', 'design', 'mapa.md'), mapa);

// ---------- 03_conhecimento/design/indice-reverso.md ----------
const titulosSecao = { topico: 'Tópicos', doc: 'Docs de estudo', repo: 'Repositórios clonados (05_terceiros/repos_ref/, fora do Git — link para a origem)',
  vm: 'Repositórios estudados na VM (doc 33)', ferramenta: 'Ferramentas', toolkit: 'Toolkits', starter_kit: 'Kits de partida',
  link: 'Arquivos de links', mcp: 'MCPs (04_recursos/mcp/catalogo.md)' };
let rev = `# Índice reverso: artefato → conceitos (gerado)\n\n> Gerado por \`node 04_recursos/ferramentas/gerar-mapa-de-design.mjs\`. Use para saber que conceitos um tópico, doc, `
  + `repositório, ferramenta, kit, link ou MCP serve. Caminhos relativos a esta pasta.\n`;
const relDe = (de, para) => { const a = de.split('/'), b = para.split('/'); let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/') || '.'; };
const alvo = (caminho) => (caminho.startsWith('http') ? caminho : relDe('03_conhecimento/design', caminho));
for (const [tipo, titulo] of Object.entries(titulosSecao)) {
  rev += `\n## ${titulo}\n\n| Artefato | Conceitos |\n|---|---|\n`;
  for (const k of Object.keys(reverso[tipo]).sort()) {
    const { caminho, conceitos: cs } = reverso[tipo][k];
    rev += `| [${k}](${alvo(caminho)}) | ${cs.map((c) => lnk(c)).join(' · ')} |\n`;
  }
}
grava(join(RAIZ, '03_conhecimento', 'design', 'indice-reverso.md'), rev);

// ---------- 03_conhecimento/design/grafo.json ----------
grava(join(RAIZ, '03_conhecimento', 'design', 'grafo.json'), JSON.stringify({
  versao: 2,
  gerado_em: hoje,
  familias: FAMILIAS,
  conceitos: conceitos.map(({ arquivo, id, titulo, familia, grupo, pergunta, estado, revisado, fontes, medidas, conceitos: viz, tensoes }) =>
    ({ id, titulo, familia, grupo, pergunta, estado, revisado, arquivo: `03_conhecimento/design/conceitos/${arquivo}`, fontes, medidas, vizinhos: viz || [], tensoes: tensoes || [] })),
  artefatos: Object.fromEntries(Object.entries(reverso).map(([t, o]) => [t, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { caminho: v.caminho, conceitos: v.conceitos.map((c) => c.id) }]))])),
  arestas,
  lacunas,
}, null, 1) + '\n');

// ---------- seção "Ligações (gerado)" em cada conceito ----------
const BC = '../../';
const BR = '../../../';
for (const c of conceitos.filter((x) => x.id)) {
  const linhas = [];
  const add = (rotulo, xs) => { if (xs.length) linhas.push(`- **${rotulo}:** ${xs.join(' · ')}`); };
  add('Tópicos', (c.topicos || []).map(acharTopico).filter(Boolean).map((f) => `[${f.slice(0, 2)}](${BC}topicos/${f})`));
  add('Docs', (c.docs || []).map(acharDoc).filter(Boolean).map((f) => `[${f.slice(0, 2)}](${BR}${docsPath.get(f)})`));
  add('Clones (`05_terceiros/repos_ref/`, fora do Git)', (c.repos || []).map((r) => (clones[r] ? `[${r}](${clones[r]})` : r)));
  add('Estudados na VM', (c.vm || []).map((r) => `[${r}](https://github.com/${r})`));
  add('Ferramentas', (c.ferramentas || []).map((f) => `[${f}](${BR}04_recursos/ferramentas/${f})`));
  add('Toolkits', (c.toolkits || []).map((t) => `[${t}](${BR}04_recursos/toolkits/${t})`));
  add('Kits de partida', (c.starter_kit || []).map((k) => `[${k}](${BR}04_recursos/starter_kit/${k})`));
  add('Links', (c.links || []).map((l) => `[${l}](${BR}04_recursos/links/${l})`));
  add('MCPs', (c.mcp || []).map((m) => `[${m}](${BR}04_recursos/mcp/catalogo.md)`));
  add('Vizinhos', (c.conceitos || []).filter((v) => porId[v]).map((v) => `[${nomeCurto(porId[v])}](${porId[v].arquivo})`));
  add('Em tensão com', (c.tensoes || []).filter((v) => porId[v]).map((v) => `[${nomeCurto(porId[v])}](${porId[v].arquivo})`));
  add('Quem aponta para cá', conceitos.filter((o) => (o.conceitos || []).includes(c.id)).map((o) => `[${nomeCurto(o)}](${o.arquivo})`));
  const bloco = `${LIG_INI}\n## Ligações (gerado)\n\n${linhas.join('\n') || '- Nenhuma ligação ainda.'}\n${LIG_FIM}`;
  grava(join(DIR_CONCEITOS, c.arquivo), comBloco(c.texto, LIG_INI, LIG_FIM, bloco));
}

// ---------- tabela de conceitos do 03_conhecimento/design/README.md ----------
{
  let tab = `${TAB_INI}\n`;
  for (const [f, meta] of Object.entries(FAMILIAS)) {
    const cs = daFamilia(f);
    tab += `\n### ${meta.nome} (\`${f}\`)\n\n`;
    if (!cs.length) { tab += `A criar na frente ${meta.frente}.\n`; continue; }
    tab += `| # | Conceito | Grupo | Pergunta que ele responde | Estado |\n|---|---|---|---|---|\n`;
    for (const c of cs) tab += `| ${num(c)} | ${lnk(c)} | ${c.grupo || '—'} | ${c.pergunta || '—'} | ${c.estado || '—'} |\n`;
  }
  tab += `${TAB_FIM}`;
  const p = join(RAIZ, '03_conhecimento', 'design', 'README.md');
  const t = ler(p);
  if (t.includes(TAB_INI)) grava(p, comBloco(t, TAB_INI, TAB_FIM, tab));
}

// ---------- índices de grupo: 03_conhecimento/design/familias/<familia>.md e 03_conhecimento/design/conceitos/README.md ----------
// Hierarquia (03_conhecimento/design/modelo-de-conceito.md §Padrão de índice): README raiz → 03_conhecimento/design/README.md → familias/<f>.md → conceito.
if (!SECO) mkdirSync(join(RAIZ, '03_conhecimento', 'design', 'familias'), { recursive: true });
const AVISO = (desc) => `> Gerado por \`node 04_recursos/ferramentas/gerar-mapa-de-design.mjs\`. Não edite à mão. ${desc}\n`;
for (const [f, meta] of Object.entries(FAMILIAS)) {
  const cs = daFamilia(f);
  let t = `# Família ${meta.nome} (\`${f}\`) — índice de grupo\n\n${AVISO('Sobe para: [índice de conceitos](../README.md). Modelo: [modelo-de-conceito.md](../modelo-de-conceito.md).')}`;
  if (!cs.length) t += `\nNenhum conceito ainda: a frente ${meta.frente} cria os desta família (números reservados no modelo).\n`;
  const grupos = [...new Set(cs.map((c) => c.grupo || '—'))];
  for (const g of grupos) {
    t += `\n## Grupo \`${g}\`\n\n| # | Conceito | Pergunta | Estado | Primeira medida |\n|---|---|---|---|---|\n`;
    for (const c of cs.filter((x) => (x.grupo || '—') === g)) {
      t += `| ${num(c)} | [${nomeCurto(c)}](../conceitos/${c.arquivo}) | ${c.pergunta || '—'} | ${c.estado || '—'} | ${(c.medidas || [])[0]?.split('|')[0].trim() || '—'} |\n`;
    }
  }
  if (cs.length) {
    const conta = {};
    for (const c of cs) for (const n of c.topicos || []) { const tf = acharTopico(n); if (tf) conta[tf] = (conta[tf] || 0) + 1; }
    const top = Object.entries(conta).sort((a, b) => b[1] - a[1]).slice(0, 10);
    t += `\n## Tópicos mais ligados nesta família\n\n${top.map(([tf, n]) => `- [${tf}](../../topicos/${tf}) — ${n} conceito(s)`).join('\n') || '- nenhum'}\n`;
  }
  grava(join(RAIZ, '03_conhecimento', 'design', 'familias', `${f}.md`), t);
}
grava(join(RAIZ, '03_conhecimento', 'design', 'familias', 'README.md'), `# 03_conhecimento/design/familias — índice das famílias\n\n${AVISO('Sobe para: [índice de conceitos](../README.md).')}`
  + `\n| Família | Arquivo | Conceitos | Frente que cria os que faltam |\n|---|---|---|---|\n`
  + Object.entries(FAMILIAS).map(([f, m]) => `| ${m.nome} | [${f}.md](${f}.md) | ${daFamilia(f).length} | ${m.frente} |`).join('\n') + '\n');
{
  let t = `# 03_conhecimento/design/conceitos — índice da pasta\n\n${AVISO('Sobe para: [índice de conceitos](../README.md). Um arquivo por conceito, no formato do [modelo](../modelo-de-conceito.md).')}`
    + `\n| # | Arquivo | Família | Grupo | Estado |\n|---|---|---|---|---|\n`;
  for (const c of conceitos) t += `| ${num(c)} | [${c.arquivo}](${c.arquivo}) | [${c.familia}](../familias/${c.familia}.md) | ${c.grupo || '—'} | ${c.estado || '—'} |\n`;
  t += `\n**Conexões:** o gerador lê o YAML destes arquivos e escreve \`../mapa.md\`, \`../indice-reverso.md\`, \`../grafo.json\`, `
    + `\`../familias/\`, a tabela de \`../README.md\` e os rodapés de \`03_conhecimento/topicos/\` e dos docs \`NN_*.md\` de 02_estudos.\n`;
  grava(join(DIR_CONCEITOS, 'README.md'), t);
}

// ---------- rodapés em tópicos e docs ----------
if (ARGS.has('--rodapes')) {
  const rodape = (p, cs, oQue, base, motivo) => {
    // Sem ligação e sem exceção declarada: nenhum bloco (auditoria 2, 2026-10-28) — e o que houver é removido.
    if (!cs.length && !motivo) {
      const t = ler(p), re = new RegExp(`\\n*${RODAPE_INI.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${RODAPE_FIM}\\n*`);
      if (re.test(t)) grava(p, t.replace(re, '\n'));
      return;
    }
    const corpo = cs.length
      ? cs.map((c) => `- [${c.titulo}](${base}design/conceitos/${c.arquivo}) — ${FAMILIAS[c.familia]?.nome || c.familia}`).join('\n')
      : `- Fora do índice (${motivo}). Índice completo: [03_conhecimento/design/](${base}design/README.md).`;
    const bloco = `${RODAPE_INI}\n## Conceitos do índice\n\nO que ${oQue} realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](${base}design/README.md)):\n\n${corpo}\n${RODAPE_FIM}`;
    grava(p, comBloco(ler(p), RODAPE_INI, RODAPE_FIM, bloco, LEGADO));
  };
  for (const f of topicos) rodape(join(RAIZ, '03_conhecimento', 'topicos', f), reverso.topico[f]?.conceitos || [], 'este tópico', '../', EXCECOES.topico[f.slice(0, 2)]);
  for (const f of docsRaiz) rodape(join(RAIZ, docsPath.get(f)), reverso.doc[f]?.conceitos || [], 'este doc', '../../03_conhecimento/');
}

const resumo = `conceitos: ${conceitos.length} · tópicos: ${total('topico')}/${topicos.length} · docs: ${total('doc')}/${docsRaiz.length} · `
  + `clones: ${total('repo')}/${Object.keys(clones).length} · ligações: ${arestas.length} · pendências: ${problemas.length} · lacunas: ${lacunas.length}`;
console.log(resumo + (SECO ? ` · arquivos que mudariam: ${gravados.length}` : ` · arquivos gravados: ${gravados.length}`));
for (const p of problemas) console.log('  PENDÊNCIA ' + p);
if (ARGS.has('--estrito')) for (const l of lacunas) console.log('  LACUNA ' + l);
if (ARGS.has('--conferir') && problemas.length) process.exit(1);
if (ARGS.has('--estrito') && lacunas.length) process.exit(1);


