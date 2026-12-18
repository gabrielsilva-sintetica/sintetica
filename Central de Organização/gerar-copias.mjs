#!/usr/bin/env node
// Central de Organização (Sintetica) — copia (nunca move) os MDs de continuidade, planos de execução e relatórios
// e regrava as três tabelas-índice. Originais ficam intactos; a cópia é um retrato do momento em que o script rodou.
// Uso (raiz do repositório, só Node, sem build):  node "Central de Organização/gerar-copias.mjs"
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CENTRAL = path.join(ROOT, 'Central de Organização');
const EXE = 'docs/diario/execucoes';

const PREFIXOS = [
  [/^A[1-7]-/, 'Onda A — fundação do painel (A1 fundação, A2 Supabase, A3 API Rust, A4 agente/chat, A5 UI base, A6 identidade 4K, A7 kit do grokbot)'],
  [/^AND-/, 'App Android do painel'], [/^WIN-/, 'Programa de Windows do painel (Electron)'],
  [/^B\d+-/, 'Onda B — telas e ligações reais do painel (chat UI, tarefas ao vivo, Vega, Drive, Cursor, geração multimodelo, front ligado)'],
  [/^C2/, 'C2 — Clientes e CRM (front, geradores, pesquisa, campos, CRM agêntico)'],
  [/^C3-/, 'C3 — Comercial: visualização e WhatsApp'], [/^C4-/, 'C4 — Propostas e contratos'],
  [/^CC-/, 'Central de Comando (/comando)'], [/^CGV-/, 'Comercial na Galáxia Viva'],
  [/^D1/, 'D1 — Frota do Grok (bots, VMs, Workers)'], [/^D2-/, 'D2 — Vega por voz'], [/^D3/, 'D3 — Distilla (subagente de front-end)'],
  [/^EDWIN/, 'Edwin (propostas/CRM pela frota)'], [/^F3-/, 'F3 — agente do painel com Drive'], [/^FILA-VPS/, 'Fila da VPS e executor'],
  [/^GAL-/, 'Galáxia — docas, níveis e polimento'], [/^GVI-/, 'GVI — Galáxia Viva (motor LOD, fábrica 4K, spiders, agentes em ação, projetos dos planetas)'],
  [/^galaxia-posicoes/, 'Galáxia — posições com porquê'], [/^GPT-/, 'Oficina GPT na VPS'],
  [/^IOCUS-ADMIN/, 'Remodelagem do Admin IOCUS (feita a partir da Sintetica)'],
  [/^MAPA_PRONTIDAO/, 'Mapa de prontidão de merge da onda B'], [/^MERGE-/, 'Relatórios de merge das ondas'],
  [/^MET-/, 'Método de eficiência'], [/^P[12]-/, 'P1/P2 — porta interna da API e uso rápido do Supabase'],
  [/^RCC-/, 'Repositório via Cloud Cursor'], [/^SPA-/, 'Spider — arte'], [/^SPIDER-/, 'Spider — auditor'], [/^SPV-/, 'Spider na VPS (e pedidos à frota)'],
  [/^T1-/, 'Testes da frota, Cursor e VMs'], [/^TRI-/, 'Trilha e animações'], [/^TRN-/, 'Transições de jogo'], [/^UNI-/, 'Universo — motor e rota /universo'],
  [/^VEGA-EM-TUDO/, 'Vega em todas as telas'], [/^VERCEL-/, 'Vercel — push por branch e custo de builds'], [/^VID-/, 'Vídeos grátis (Wan)'],
  [/^CONTINUIDADE-PROXIMA-CONTA/, 'Continuidade para a próxima conta Claude'], [/^CONTROLE-PAINEL/, 'Chat de controle do painel'],
  [/^remodelagem-visual/, 'Remodelagem visual do painel'], [/^mobile-visualizacoes/, 'Visualizações no mobile'], [/^feat-painel-api-drive/, 'Rotas de Drive da API do painel'],
];
const explica = (nome) => (PREFIXOS.find(([re]) => re.test(nome)) || [null, '—'])[1];

const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
function resumo(file) {
  try {
    const linhas = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    let titulo = '', desc = '';
    for (const l of linhas) {
      const t = l.trim();
      if (!t) continue;
      if (!titulo && t.startsWith('#')) { titulo = t.replace(/^#+\s*/, ''); continue; }
      if (titulo && !desc && !t.startsWith('#') && !t.startsWith('```') && !t.startsWith('|') && t !== '---') { desc = t.replace(/[*_`>]/g, ''); break; }
    }
    return [esc(titulo).slice(0, 110), esc(desc).slice(0, 190)];
  } catch { return ['', '']; }
}

const regras = []; // {origem(abs), destino(rel à CENTRAL), tipo}
const add = (abs, dest) => regras.push({ abs, dest });
const lsMd = (dir, re = /\.(md|json)$/i) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f) && fs.statSync(path.join(dir, f)).isFile()).map((f) => path.join(dir, f)) : []);

// --- 01 continuidade
for (const f of lsMd(path.join(ROOT, EXE), /\.md$/i)) {
  const n = path.basename(f);
  if (/RELATORIO|MAPA_PRONTIDAO/i.test(n)) continue;                      // vão para 03
  if (/prompt|pedido-a-frota|visao-e-chats/i.test(n)) continue;           // vão para 02
  if (n === 'README.md') add(f, '01_continuidade/execucoes_do_painel/README_original_execucoes.md');
  else add(f, `01_continuidade/execucoes_do_painel/${n}`);
}
add(path.join(ROOT, EXE, 'feat-painel-api-drive-rotas.md'), '01_continuidade/execucoes_do_painel/feat-painel-api-drive-rotas.md');
for (const f of lsMd(path.join(ROOT, 'agentes/distilla/docs/diario/execucoes'), /\.md$/i)) add(f, `01_continuidade/execucoes_do_distilla/${path.basename(f)}`);
for (const f of lsMd(path.join(ROOT, 'docs/memorias'), /\.md$/i)) add(f, `01_continuidade/memorias_de_sessao_R11/${path.basename(f)}`);
for (const f of lsMd(path.join(ROOT, 'continuidade/multi_agent_continuity'), /\.md$/i)) add(f, `01_continuidade/continuidade_da_conta/${path.basename(f)}`);
add(path.join(ROOT, 'docs/diario/README.md'), '01_continuidade/execucoes_do_painel/README_docs_diario.md');

// --- 02 garantias (aqui = planos de execução; a Sintetica não aplicou o método de Garantia)
for (const f of lsMd(path.join(ROOT, EXE), /\.md$/i)) {
  const n = path.basename(f);
  if (/prompt|pedido-a-frota|visao-e-chats/i.test(n)) add(f, `02_garantias_de_execucao/planos_e_pedidos_da_sintetica/${n}`);
}
add(path.join(ROOT, 'painel/00_PLANO_MESTRE.md'), '02_garantias_de_execucao/planos_e_pedidos_da_sintetica/painel--00_PLANO_MESTRE.md');
add(path.join(ROOT, 'painel/README.md'), '02_garantias_de_execucao/planos_e_pedidos_da_sintetica/painel--README.md');
for (const f of lsMd(path.join(ROOT, 'painel/branches'), /\.md$/i)) add(f, `02_garantias_de_execucao/planos_por_branch_do_painel/${path.basename(f)}`);
add(path.join(ROOT, 'agentes/distilla/PLANO_DE_RODADAS.md'), '02_garantias_de_execucao/planos_e_pedidos_da_sintetica/distilla--PLANO_DE_RODADAS.md');
add('C:/dev/IOCUS_Park/iocus/docs/diario/2026-11-20/AUDITORIA_ATIVIDADE/00_METODO_EFICIENTE_v2.2.md', '02_garantias_de_execucao/metodo_eficiente_v2.2/00_METODO_EFICIENTE_v2.2.md');

// --- 03 relatórios
for (const f of lsMd(path.join(ROOT, EXE), /RELATORIO|MAPA_PRONTIDAO/i)) add(f, `03_relatorios/merge_e_prontidao/${path.basename(f)}`);
for (const f of lsMd(path.join(ROOT, EXE), /^(b2|chat|qa)[-_a-z0-9]*report.*\.json$/i)) add(f, `03_relatorios/qa_e_testes/${path.basename(f)}`);
for (const f of lsMd(path.join(ROOT, EXE), /^qa-.*\.json$/i)) add(f, `03_relatorios/qa_e_testes/${path.basename(f)}`);
add(path.join(ROOT, 'processo/base_standard_rituals_v2/13_RELATORIOS.md'), '03_relatorios/metodo/13_RELATORIOS_padrao.md');
add(path.join(ROOT, 'docs/memorias/2026-11-06--claude-code--higienizacao-de-disco.md'), '03_relatorios/metodo/relatorio_higienizacao_de_disco_06-11.md');

// --- executa
const feitos = []; const vistos = new Set();
for (const r of regras) {
  if (vistos.has(r.dest) || !fs.existsSync(r.abs)) continue; vistos.add(r.dest);
  const d = path.join(CENTRAL, r.dest); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(r.abs, d);
  const [t, s] = /\.md$/i.test(r.abs) ? resumo(r.abs) : ['(JSON)', ''];
  feitos.push({ ...r, titulo: t, desc: s, orig: path.relative(ROOT, r.abs).startsWith('..') ? r.abs.replace(/\\/g, '/') : path.relative(ROOT, r.abs).replace(/\\/g, '/') });
}

function tabela(arq, titulo, intro, prefixo, comExplica) {
  const L = feitos.filter((f) => f.dest.startsWith(prefixo));
  const por = {}; for (const f of L) (por[path.dirname(f.dest)] ||= []).push(f);
  let o = `# ${titulo}\n\nGerado por \`gerar-copias.mjs\` (${new Date().toISOString().slice(0, 10)}). ${intro}\n\nTotal: **${L.length}** arquivos.\n`;
  for (const [pasta, arr] of Object.entries(por)) {
    o += `\n## ${pasta.replace(prefixo, '') || '/'} (${arr.length})\n\n| Cópia aqui | Original | Título | ${comExplica ? 'Relação (prefixo)' : 'Primeira linha'} |\n|---|---|---|---|\n`;
    for (const f of arr.sort((a, b) => a.dest.localeCompare(b.dest))) {
      const n = path.basename(f.dest);
      o += `| \`${n}\` | \`${esc(f.orig)}\` | ${f.titulo} | ${comExplica ? esc(explica(n)) + (f.desc ? ' · ' + f.desc.slice(0, 80) : '') : f.desc} |\n`;
    }
  }
  fs.writeFileSync(path.join(CENTRAL, arq), o);
}
tabela('01_continuidade/TABELA_CONTINUIDADE.md', 'Tabela — arquivos de continuidade', 'Cópia → original → título → a que se liga.', '01_continuidade/', true);
tabela('02_garantias_de_execucao/TABELA_PLANOS_E_GARANTIAS.md', 'Tabela — planos de execução e Garantias', 'Cópia → original → título.', '02_garantias_de_execucao/', true);
tabela('03_relatorios/TABELA_RELATORIOS.md', 'Tabela — relatórios', 'Cópia → original → título.', '03_relatorios/', true);
console.log(`copiados: ${feitos.length}`);
