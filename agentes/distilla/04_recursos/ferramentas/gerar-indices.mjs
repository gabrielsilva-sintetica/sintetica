// gerar-indices.mjs — gera um INDICE.md em cada pasta da Distilla (menos dentro dos clones de 05_terceiros/repos_ref/, que são de terceiros)
// e preenche as tabelas automáticas do INDICE_MESTRE.md (entre os marcadores <!-- X:INI --> e <!-- X:FIM -->).
// Uso:  node 04_recursos/ferramentas/gerar-indices.mjs [--movimentos <mapa.tsv>]   grava
//       node 04_recursos/ferramentas/gerar-indices.mjs --conferir                  falha (código 1) se algum índice faltar ou estiver desatualizado
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const CONFERIR = args.includes('--conferir');
const MOV = args.includes('--movimentos') ? args[args.indexOf('--movimentos') + 1] : null;
const HOJE = '2026-12-17';
const IGNORAR = new Set(['node_modules', '.git', '.next', '.venv', 'venv', '__pycache__']);
const rel = (p) => relative(RAIZ, p).split(sep).join('/');
const ler = (p) => readFileSync(p, 'utf8');
const esc = (s) => String(s).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const kb = (n) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);
const ehClone = (r) => r.startsWith('05_terceiros/repos_ref/') && r !== '05_terceiros/repos_ref';

const FOLDER_TEXT = {
  '01_metodo': 'Método do Distilla: como pesquisar, orquestrar, ler e registrar. Leia o [INDICE_MESTRE](../INDICE_MESTRE.md) primeiro; depois daqui: METODO_PRINCIPAL.md (o método principal, em três fases), modelos/ (os modelos dos entregáveis), METODO_DE_PESQUISA.md (como pesquisar e salvar), PLANO_DE_RODADAS.md (rodadas programadas), PROMPT_ORQUESTRADOR.md (prompt do chat orquestrador), DRIVE.md (onde ficam os arquivos pesados) e as pastas continuidade/, instrucoes/ e docs/.',
  '01_metodo/modelos': 'Modelos dos entregáveis do método principal, um por passo: brandbook, benchmarking, plano de design, plano de mockups, plano de execução FrontEnd, MD de execução por página e relatório pós-teste. Copie para o projeto e preencha cada seção.',
  '01_metodo/continuidade': 'O método inteiro, escrito para outro agente continuar de outra máquina ou de outra conversa, sem reler o repositório.',
  '01_metodo/instrucoes': 'Prompts e briefings prontos para agentes: prompt de agente novo, modelo de brief de rodada, rituais de eficiência e branches, uso correto das ferramentas de geração.',
  '01_metodo/docs': 'Registros de execução do repositório (o diário de frentes).',
  '01_metodo/docs/diario': 'Diário de execução: uma pasta de execuções com um MD por frente.',
  '02_estudos': 'Estudos numerados (01 a 35) com evidência datada: sites, repositórios, vídeos de UX, componentes e rodadas. Cada subpasta é um tema; o [INDICE_MESTRE](../INDICE_MESTRE.md) tem a tabela de todos.',
  '02_estudos/01_sintese-e-comparativos': 'Síntese: arquitetura da Sintetica, comparativos entre os estudos e lições de aplicação das rodadas 5 e 6.',
  '02_estudos/02_fundamentos-e-receitas': 'Receitas de código (snippets) e apostilas de design gráfico e malha de conceitos.',
  '02_estudos/03_sites-e-marcas': 'Estudos de sites de marcas e de sites semelhantes: medição em navegador, código, chunks e comparação.',
  '02_estudos/04_repositorios': 'Estudos de repositórios de referência: design responsivo e CSS, performance, acessibilidade, segurança, SEO, tooling e lacunas.',
  '02_estudos/05_videos-ux': 'Resumos com palavras próprias de vídeos de UX e design estudados. A transcrição não é guardada (regra de direitos).',
  '02_estudos/06_componentes-e-ferramentas': 'Templates de landing, bibliotecas de componentes (shadcn, React Bits), MCPs, CLIs e skills testados.',
  '02_estudos/07_rodadas-5-a-8': 'Documentos das rodadas 5 a 8 sobre repositórios, links, sites e apps. Os vídeos dessas rodadas estão em 05_videos-ux.',
  '03_conhecimento/design': 'Índice de conceitos de design (o Pilar 1 do repositório): 64 conceitos em 8 famílias. Cada conceito liga a tópicos, docs, clones, ferramentas, toolkits, kits e MCPs. Comece por [README.md](README.md) e pelo [índice reverso](indice-reverso.md).',
  '03_conhecimento/design/conceitos': 'Os 64 conceitos, um arquivo por conceito (NN-nome.md), com cabeçalho YAML (família, estado, tópicos, docs, clones, ferramentas) e a seção de ligações gerada.',
  '03_conhecimento/design/familias': 'Um índice por família de conceitos: gráfico, layout, UX, qualidade, marca, copy, conversão e processo.',
  '03_conhecimento/topicos': 'Guias práticos por assunto (01 a 36): receita, armadilhas e checklist. O [30](30-mapa-de-evidencias-e-indice.md) é o mapa de evidências e o índice de todos.',
  '03_conhecimento/copy': 'Copywriting e conversão para sites, apps e plataformas, em pastas numeradas: fundamentos, estruturas e fórmulas, títulos e ganchos, histórias, oferta e objeções, microcopy e interface, checklists, por fonte e ferramentas.',
  '04_recursos/toolkits': 'Kits que o agente pode usar: geração de imagens, direção de design, estudo de vídeos, pesquisa na VM, sistema de ilustração, Nano Banana no Antigravity, remodelagem pela VPS. Cada kit tem README com como rodar.',
  '04_recursos/starter_kit': 'Dois kits de partida de landing page testados: vanilla (sem framework) e nextjs (Next.js).',
  '04_recursos/ferramentas': 'Scripts reutilizáveis: gerar o mapa de design, conferir links, auditorias de QA, capturas de tela, detecção de pilha, fichas de loja, manifesto dos clones e este gerador de índices.',
  '04_recursos/mcp': 'Catálogo dos servidores MCP testados, com versão fixa, e o mcp.json de exemplo.',
  '04_recursos/cli': 'Linhas de comando testadas: versão, comando que funcionou e armadilha encontrada.',
  '04_recursos/apis': 'APIs abertas que o agente consulta para decidir com dado: suporte de navegador, versões de pacote, licença, métricas de campo.',
  '04_recursos/links': 'Massas de links por tema (um arquivo por tema), com o status conferido e o doc que estudou cada um.',
  '03_conhecimento/memorias': 'Memórias de aplicação: como este conhecimento já foi usado em projetos reais. São estudos de caso; as regras valem para qualquer projeto.',
  '06_agente': 'Especificação do futuro agente de otimização de front-end e UX. Rascunho v0: nada foi construído nem testado como agente.',
  '05_terceiros/repos_ref': 'Clones rasos (e sparse, quando o repositório é grande) de repositórios de terceiros, usados para ler código e medir. Ficam fora do Git: cada clone tem o próprio .git e a própria licença. Os clones não recebem índice interno; a tabela abaixo descreve cada um.',
  '05_terceiros/webstar_raw': 'Código de site de terceiros (build do Web Star Studio), só para estudo local. Não vai ao Git nem ao Drive e não é para redistribuir (regra do .gitignore).',
  '05_terceiros/webstar_raw/assets': 'Bundles de JavaScript e CSS do site estudado (arquivos gerados pelo build).',
  '03_conhecimento': 'Conhecimento de consulta: design (conceitos, índice reverso e grafo), guias práticos (topicos), copywriting (copy) e memórias de aplicação. Consulte conforme o problema; cada pasta tem o seu índice.',
  '04_recursos': 'Recursos que o agente executa ou copia: kits (toolkits), kits de partida (starter_kit), scripts (ferramentas), catálogos de MCP (mcp), CLI (cli), APIs (apis) e massas de links (links).',
  '05_terceiros': 'Material de terceiros, fora do Git: clones de repositórios de referência (repos_ref) e o código do site estudado (webstar_raw). Leia a licença antes de usar qualquer coisa daqui.'
};

const TEMA = {
  'a11y-dialog':'acessibilidade (diálogos)','aria-practices':'acessibilidade (padrões ARIA)','focus-trap':'acessibilidade (foco)','axe-core-npm':'acessibilidade (testes)','govuk-frontend':'sistema de design acessível','moj-frontend':'sistema de design acessível','uswds':'sistema de design acessível',
  'lighthouse':'performance e QA','lighthouse-ci':'performance e QA','lighthouse-ci-action':'performance e QA','unlighthouse':'performance e QA','web-vitals':'performance (métricas)','size-limit':'performance (peso de JS)','partytown':'performance (scripts de terceiros)','quicklink':'performance (pré-carregamento)','instant.page':'performance (pré-carregamento)','lite-youtube-embed':'performance (vídeo embutido)','sharp':'imagem (performance)','file-type':'utilitário (tipo de arquivo)',
  'alpine':'framework leve','htmx':'framework leve (HTML dinâmico)','preact':'framework leve','solid':'framework reativo','qwik':'framework (carregamento sob demanda)','pico':'CSS semântico','photoswipe':'galeria de imagens','nim':'utilitário',
  'modern-css-reset':'CSS e layout','open-props':'CSS e tokens','utopia-core-scss':'CSS fluido (tipografia e espaço)','capsize':'tipografia','smolcss':'CSS e layout','cssremedy':'CSS e layout','tailwindcss':'CSS e layout','tailwind-landing-page-template':'landing page','scroll-timeline':'CSS e animação de scroll','view-transitions-demos':'animação (transições de página)','io23-scroll-driven-animations-codelab':'animação de scroll','cq-demos':'container queries (demos)','masonry':'layout em alvenaria','style-dictionary':'tokens de design','fontaine':'tipografia','fontsource':'tipografia','carbon':'sistema de design (IBM)',
  'shadcn-ui':'componentes React','react-bits':'componentes React animados','magicui':'componentes React animados','animate-ui':'componentes React animados','motion-primitives':'componentes React animados','kibo-ui':'componentes React','coss-ui':'componentes React','untitledui-react':'componentes React','park-ui':'componentes React','heroui':'componentes React','primer-react':'componentes React','react-spectrum':'componentes React acessíveis','ark-ui':'componentes React acessíveis','base-ui':'componentes React acessíveis','reui':'componentes React','diceui':'componentes React','cmdk':'componentes React (busca e comando)','react-day-picker':'componentes React (calendário)','embla-carousel':'componentes React (carrossel)','shadcn-landing-page':'landing page (shadcn)','open-react-template':'template de landing','novel':'editor de texto','tiptap':'editor de texto',
  'motion':'animação','gsap':'animação','auto-animate':'animação','lenis':'scroll suave','theatre':'animação','rive-wasm':'animação','dotlottie-web':'animação','splitting':'animação de texto','barba':'transições de página','swup':'transições de página','next-view-transitions':'transições de página','driver-js':'tour guiado (UX)','cobe':'globo 3D','three-js':'3D','dom-examples':'padrões de DOM',
  'conform':'formulários','tanstack-form':'formulários','tanstack-table':'tabelas e dados','nuqs':'estado na URL','react-admin':'painéis administrativos','refine':'painéis administrativos','formbricks':'pesquisas e formulários','uppy':'upload de arquivos','tremor':'gráficos e dashboards','visx':'gráficos','observable-plot':'gráficos',
  'astro':'framework de sites','astrowind':'template de site','astro-paper':'template de blog','astroship':'template de site','starlight':'documentação','docusaurus':'documentação','next-saas-stripe-starter':'template SaaS','saas-starter':'template SaaS','SaaS-Boilerplate':'template SaaS','nextjs-subscription-payments':'template SaaS (pagamento)','taxonomy':'template Next.js','next-sitemap':'SEO (sitemap)','next-themes':'tema claro e escuro','medusa-dtc-starter':'e-commerce','saleor-storefront':'e-commerce','hydrogen':'e-commerce','vercel-shop':'e-commerce','dawn':'e-commerce (tema de loja)',
  'vercel-flags':'feature flags','growthbook':'experimentos e flags','posthog-js':'analytics','umami':'analytics','sentry-javascript':'monitoramento de erros','vitest':'testes','msw':'testes (mock de API)','storybook':'catálogo de componentes','cal-diy':'agendamento',
  'mjml':'e-mail','react-email':'e-mail','helmet':'segurança (cabeçalhos)','dompurify':'segurança (sanitização)','csp-evaluator':'segurança (CSP)','simplewebauthn':'segurança (login sem senha)','ratelimit-js':'segurança (limite de uso)','schema-dts':'SEO (dados estruturados)','pagefind':'busca no site','serwist':'PWA e cache offline',
  'supabase':'backend','payload':'backend (CMS)','novu':'notificações','grafana':'dashboards e observabilidade','typst':'documentos',
  'agent-skills':'skills de agente (sem licença)','web-interface-guidelines':'guia de interface','gui-challenges':'guia de interface (desafios)','chrome-devtools-mcp':'MCP (navegador)',
  'getlayers-ai-design-vault':'design com IA','getlayers-getlayers-plugin':'design com IA','getlayers-next16-claude-starter':'design com IA'
};

function entradas(dir) {
  return readdirSync(dir, { withFileTypes: true }).filter((e) => !IGNORAR.has(e.name)).sort((a, b) => a.name.localeCompare(b.name));
}
function contar(dir) {
  let n = 0;
  for (const e of entradas(dir)) { const p = join(dir, e.name); if (e.isDirectory()) { if (!ehClone(rel(p))) n += contar(p); } else if (e.name !== 'INDICE.md') n++; }
  return n;
}
function titulo(md) {
  const t = ler(md).split(/\r?\n/);
  let i = 0; if (t[0] === '---') { const f = t.indexOf('---', 1); if (f > 0) i = f + 1; }
  for (let j = i; j < t.length; j++) { const m = t[j].match(/^#\s+(.+?)\s*#*\s*$/); if (m) return m[1]; }
  for (let j = i; j < t.length; j++) { const s = t[j].trim(); if (s && !s.startsWith('<!--') && !s.startsWith('>') && !s.startsWith('---')) return s; }
  return '(documento sem texto)';
}
function comentario(file) {
  for (const s0 of ler(file).split(/\r?\n/).slice(0, 20)) {
    const s = s0.trim(); if (!s || s.startsWith('#!')) continue;
    const m = s.match(/^(\/\/+|#+|\/\*+|\*|"""|''')\s*(.*)$/);
    if (m && m[2]) return m[2].replace(/\*\/$/, '').replace(/"""$/, '').trim();
  }
  return null;
}
// Descrições escritas à mão para arquivos que não têm título nem comentário (chave: caminho relativo à raiz).
const DESCRICAO = {
  '04_recursos/mcp/mcp.json.exemplo': 'Exemplo de .mcp.json para o Claude Code: copie só as entradas que for usar. Versões fixadas em 23/10/2026.',
  '04_recursos/starter_kit/nextjs/.env.example': 'Modelo das variáveis de ambiente do kit Next.js (URL pública e afins), sem valores secretos. Copie para .env.local no desenvolvimento.',
  '04_recursos/starter_kit/nextjs/app/globals.css': 'Estilos globais do kit Next.js: camadas, tokens fluidos, reset, layout e movimento reduzido. É o primeiro a ser importado.',
  '04_recursos/starter_kit/nextjs/styles/components.css': 'Estilos dos componentes de components/ui do kit Next.js, numa camada própria.',
  '04_recursos/starter_kit/nextjs/styles/sections.css': 'Estilos das seções de components/sections do kit Next.js (hero, cards, FAQ e rodapé), com uma classe curta por bloco.',
  '04_recursos/starter_kit/vanilla/index.html': 'Página de exemplo do kit vanilla (sem framework), com as seções da landing.',
  '04_recursos/starter_kit/vanilla/css/base.css': 'Reset, tokens fluidos, container e grid do kit vanilla. Para trocar a marca, mude só as variáveis --brand, --dark e --light.',
  '04_recursos/starter_kit/vanilla/css/motion.css': 'Movimento do kit vanilla: reveal, stagger, blur, marquee, cena sticky com fallback em JS e movimento reduzido.',
  '04_recursos/starter_kit/vanilla/css/sections.css': 'Componentes das seções de exemplo do kit vanilla (cabeçalho, hero, cards, FAQ, formulário e rodapé). Apague o que não usar.',
  '05_terceiros/webstar_raw/index.html': 'Página inicial do site estudado. Código de terceiro: só estudo local, não reutilizar.',
  '05_terceiros/webstar_raw/manifest.webmanifest': 'Manifesto do app (PWA) do site estudado. Código de terceiro: só estudo local.',
  '05_terceiros/webstar_raw/sitemap.xml': 'Mapa do site estudado (páginas e idiomas). Código de terceiro: só estudo local.',
  '05_terceiros/webstar_raw/assets/index-BZ7os5Jo.css': 'Folha de estilo principal do site estudado, compilada e minificada. Código de terceiro: só estudo local.',
  '05_terceiros/webstar_raw/assets/JourneyGlobeSection-D5hF-GKb.css': 'Estilo da seção do globo (jornada) do site estudado. Código de terceiro: só estudo local.',
  '05_terceiros/webstar_raw/assets/landing-page-g1HDVVi7.css': 'Estilo da página de entrada do site estudado (utilitários de layout). Código de terceiro: só estudo local.',
};
function descreve(full, name) {
  const ext = extname(name).toLowerCase(); const tam = kb(statSync(full).size);
  if (DESCRICAO[rel(full)]) return { tipo: ext ? ext.slice(1) : 'arquivo', o: DESCRICAO[rel(full)], tam };
  if (name === '.gitignore') return { tipo: 'configuração do Git', o: 'regras do que o Git não guarda (clones, webstar_raw, segredos, build)', tam };
  if (name === '.gitattributes') return { tipo: 'configuração do Git', o: 'atributos de arquivos do Git', tam };
  if (ext === '.md') return { tipo: 'documento', o: titulo(full), tam };
  if (['.mjs', '.js', '.cjs', '.ts', '.tsx', '.jsx'].includes(ext)) return { tipo: 'script JS', o: comentario(full) || 'código sem cabeçalho', tam };
  if (ext === '.py') return { tipo: 'script Python', o: comentario(full) || 'script sem cabeçalho', tam };
  if (ext === '.sh' || ext === '.ps1') return { tipo: 'script de terminal', o: comentario(full) || 'script sem cabeçalho', tam };
  if (ext === '.json') {
    try { const j = JSON.parse(ler(full)); return { tipo: 'dados (JSON)', o: Array.isArray(j) ? `lista com ${j.length} itens` : `objeto com as chaves: ${Object.keys(j).slice(0, 8).join(', ')}`, tam }; }
    catch { return { tipo: 'dados (JSON)', o: 'JSON (não lido)', tam }; }
  }
  if (ext === '.tsv' || ext === '.csv') return { tipo: 'tabela', o: `colunas: ${(ler(full).split(/\r?\n/)[0] || '').split(/\t|,/).slice(0, 7).join(' · ')}`, tam };
  if (['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif'].includes(ext)) return { tipo: 'imagem', o: `imagem ${ext.slice(1)}`, tam };
  if (ext === '.svg') return { tipo: 'vetor SVG', o: 'gráfico vetorial', tam };
  if (ext === '.txt') return { tipo: 'texto', o: ler(full).split(/\r?\n/).find((s) => s.trim()) || '(vazio)', tam };
  return { tipo: ext ? ext.slice(1) : 'arquivo', o: 'arquivo sem descrição automática', tam };
}
function clonesDoManifesto() {
  const m = new Map();
  for (const l of ler(join(RAIZ, '05_terceiros/repos_ref', 'MANIFESTO.md')).split(/\r?\n/)) {
    if (!l.startsWith('| `')) continue;
    const c = l.split('|').map((x) => x.trim());
    m.set(c[1].replace(/`/g, ''), { url: c[2], commit: c[3].replace(/`/g, ''), data: c[4], lic: c[6], citado: c[7] });
  }
  return m;
}
const semTema = [];
function gerarIndice(dir) {
  const r = rel(dir);
  const prof = r.split('/').length;
  const up = '../'.repeat(prof);
  const pai = prof === 1 ? `${up}INDICE_MESTRE.md` : '../INDICE.md';
  const ents = entradas(dir);
  const subs = ents.filter((e) => e.isDirectory() && !ehClone(rel(join(dir, e.name))));
  const clones = ents.filter((e) => e.isDirectory() && ehClone(rel(join(dir, e.name))));
  const fils = ents.filter((e) => !e.isDirectory() && e.name !== 'INDICE.md');
  let s = `# Índice de \`${r}/\`\n\n`;
  s += `> [Índice mestre](${up}INDICE_MESTRE.md) · [pasta acima](${pai})\n`;
  s += `> Gerado por \`04_recursos/ferramentas/gerar-indices.mjs\` em ${HOJE}. Nesta pasta: ${fils.length} arquivo(s) e ${subs.length + clones.length} pasta(s). Total recursivo: ${contar(dir)} arquivo(s).\n\n`;
  const intro = FOLDER_TEXT[r] || (existsSync(join(dir, 'README.md')) ? `Pasta \`${r}/\`. O README desta pasta diz: ${titulo(join(dir, 'README.md'))} ([README.md](README.md)).` : `Pasta \`${r}/\`.`);
  s += `## O que é esta pasta\n\n${intro}\n\n`;
  if (r === '05_terceiros/repos_ref') {
    const man = clonesDoManifesto();
    s += `## Clones de referência (${clones.length})\n\nCada linha é uma pasta \`05_terceiros/repos_ref/<nome>/\`. Sem índice interno, de propósito: são códigos de terceiros, cada um com o próprio \`.git\`; o que cada um é está nesta tabela.\n\n`;
    s += `| Clone | Tema | Licença | Commit | Data | Citado em | Origem |\n|---|---|---|---|---|---|---|\n`;
    for (const e of clones) {
      const info = man.get(e.name) || {};
      const tema = TEMA[e.name] || 'sem tema definido';
      if (!TEMA[e.name]) semTema.push(e.name);
      s += `| [${esc(e.name)}/](${encodeURI(e.name)}/) | ${esc(tema)} | ${esc(info.lic || '?')} | ${esc(info.commit || '?')} | ${esc(info.data || '?')} | ${esc(info.citado || '—')} | ${esc(info.url || '?')} |\n`;
    }
    s += '\n';
  } else if (subs.length) {
    s += `## Subpastas\n\n| Pasta | Arquivos (recursivo) | Índice |\n|---|---:|---|\n`;
    for (const e of subs) s += `| [${esc(e.name)}/](${encodeURI(e.name)}/INDICE.md) | ${contar(join(dir, e.name))} | [INDICE](${encodeURI(e.name)}/INDICE.md) |\n`;
    s += '\n';
  }
  if (fils.length) {
    s += `## Arquivos desta pasta\n\n| Arquivo | Tipo | Tamanho | O que é |\n|---|---|---:|---|\n`;
    for (const e of fils) { const d = descreve(join(dir, e.name), e.name); s += `| [${esc(e.name)}](${encodeURI(e.name)}) | ${d.tipo} | ${d.tam} | ${esc(d.o)} |\n`; }
    s += '\n';
  }
  return s;
}
function pastas(dir, acc = []) {
  for (const e of entradas(dir)) { if (!e.isDirectory()) continue; const p = join(dir, e.name); if (ehClone(rel(p))) continue; acc.push(p); pastas(p, acc); }
  return acc;
}
const dirs = pastas(RAIZ).filter((p) => !ehClone(rel(p)));
const ruim = [];
let escritos = 0, ok = 0;
for (const d of dirs) {
  if (rel(d) === '05_terceiros/repos_ref' || !rel(d).startsWith('05_terceiros/repos_ref')) { /* ok */ }
  const alvo = join(d, 'INDICE.md');
  const novo = gerarIndice(d);
  if (CONFERIR) { if (!existsSync(alvo)) ruim.push('falta: ' + rel(alvo)); else if (ler(alvo) !== novo) ruim.push('desatualizado: ' + rel(alvo)); else ok++; }
  else { writeFileSync(alvo, novo, 'utf8'); escritos++; }
}
// índice mestre: tabelas automáticas entre marcadores
const mestre = join(RAIZ, 'INDICE_MESTRE.md');
const setBloco = (txt, nome, corpo) => {
  const ini = `<!-- ${nome}:INI -->`, fim = `<!-- ${nome}:FIM -->`;
  const i = txt.indexOf(ini), f = txt.indexOf(fim);
  if (i < 0 || f < 0) { ruim.push(`mestre sem marcador ${nome}`); return txt; }
  return txt.slice(0, i + ini.length) + '\n' + corpo + '\n' + txt.slice(f);
};
if (existsSync(mestre)) {
  let t = ler(mestre);
  const todos = pastas(RAIZ).filter((p) => !ehClone(rel(p)));
  const mapa = todos.map((d) => { const prof = rel(d).split('/').length; return `${'  '.repeat(prof - 1)}- [\`${rel(d)}/\`](${rel(d)}/INDICE.md) — ${contar(d)} arquivo(s)`; }).join('\n');
  const est = [];
  const base = join(RAIZ, '02_estudos');
  if (existsSync(base)) for (const sub of entradas(base).filter((e) => e.isDirectory())) for (const f of entradas(join(base, sub.name)).filter((e) => !e.isDirectory() && /^\d\d_.*\.md$/.test(e.name))) {
    est.push(`| ${f.name.slice(0, 2)} | ${esc(titulo(join(base, sub.name, f.name)))} | [${sub.name}/](02_estudos/${sub.name}/INDICE.md) | [${f.name}](02_estudos/${sub.name}/${encodeURI(f.name)}) |`);
  }
  const estTab = `| Nº | Título do estudo | Tema (pasta) | Arquivo |\n|---|---|---|---|\n${est.join('\n')}`;
  t = setBloco(t, 'MAPA', mapa);
  t = setBloco(t, 'ESTUDOS', estTab);
  if (MOV && existsSync(MOV)) {
    const linhas = ler(MOV).replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((l) => l.split('\t'));
    const tabMov = `| Antes (na Distilla original) | Agora (na cópia reorganizada) |\n|---|---|\n` + linhas.map(([a, b]) => `| \`${a}\` | \`${b}\` |`).join('\n');
    t = setBloco(t, 'MOVIMENTOS', tabMov);
  }
  if (CONFERIR) { if (t !== ler(mestre)) ruim.push('INDICE_MESTRE.md desatualizado nas tabelas automáticas'); }
  else writeFileSync(mestre, t, 'utf8');
  // cobertura: todo INDICE.md aparece no mestre
  for (const d of dirs) { const p = rel(join(d, 'INDICE.md')); if (!t.includes(p)) ruim.push('mestre não linka ' + p); }
}
if (semTema.length) console.log('clones sem tema definido: ' + semTema.join(', '));
if (CONFERIR) { console.log(`indices: ${dirs.length} pastas · em dia: ${ok} · problemas: ${ruim.length}`); ruim.slice(0, 30).forEach((r) => console.log('  ' + r)); process.exit(ruim.length ? 1 : 0); }
console.log(`indices gravados: ${escritos} de ${dirs.length} pastas${existsSync(mestre) ? ' · mestre atualizado' : ''}`);

