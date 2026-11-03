// Cria a Distilla gerenciada (conta do Fernando) e põe ela no time do VEGA (ordem do Gabriel, 03/11: "nos mesmos moldes
// exatos de nuances" do VEGA e do Edwin; "PRECISA ESTAR TUDO CONECTADO SE NÃO, NÃO ADIANTA").
// Idempotente: o que já existe fica em estado.json e não é recriado. `--atualizar` gera versão nova da Distilla e das
// skills dela; o VEGA ganha versão nova só quando o roster ou o texto mudam (lê a versão atual e só acrescenta).
// Ambiente: ANTHROPIC_API_KEY_VEGA e ATLAS_MCP_URL (~/.sintetica/painel-prod.env na VPS). Roda na VPS, na pasta
// ~/camada2-piloto, com o repositório em /srv/sintetica/sintetica (os textos integrais das skills vêm de lá).
import Anthropic, { toFile } from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const ARQ = new URL('./estado.json', import.meta.url);
const estado = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const salvar = () => fs.writeFileSync(ARQ, JSON.stringify(estado, null, 2) + '\n');
const REPO = process.env.SINTETICA_REPO || '/srv/sintetica/sintetica';
const URL_ATLAS = process.env.ATLAS_MCP_URL || estado.atlas_mcp_url;
const atualizar = process.argv.includes('--atualizar');
if (!URL_ATLAS) throw new Error('ATLAS_MCP_URL no ambiente');

// 1. Ambiente da frente de front: MCP liberado e pacotes liberados (a Distilla pode rodar um formatador na sessão);
//    o push vai pelo proxy de git da plataforma. O VEGA usa o mesmo ambiente quando a Distilla está no time dele.
if (!estado.ambiente_front) {
  const e = await cliente.beta.environments.create({
    name: 'camadas-front',
    config: { type: 'cloud', networking: { type: 'limited', allow_package_managers: true, allow_mcp_servers: true } },
  });
  estado.ambiente_front = e.id; salvar();
}

// 2. Skills da Distilla: o método dela (com os integrais), o método dos Workers (com os integrais) e o índice
const md = async (caminho, nome) => toFile(fs.createReadStream(caminho), nome, { type: 'text/markdown' });
const local = (nome) => new URL(`./skills/${nome}/SKILL.md`, import.meta.url).pathname;
const SKILLS = {
  'distilla-front': {
    'SKILL.md': local('distilla-front'),
    'DISTILLA.md': `${REPO}/agentes/distilla/DISTILLA.md`,
    'CARTILHA.md': `${REPO}/agentes/distilla/CARTILHA.md`,
    'frontend.md': `${REPO}/docs/integracoes/frontend.md`,
    'painel-visual.md': `${REPO}/docs/integracoes/painel-visual.md`,
  },
  'metodo-dos-workers': {
    'SKILL.md': local('metodo-dos-workers'),
    'oficina-gpt.md': `${REPO}/docs/integracoes/oficina-gpt.md`,
    'geracao-de-midia.md': `${REPO}/docs/integracoes/geracao-de-midia.md`,
    'pecas-visuais.md': `${REPO}/docs/integracoes/pecas-visuais.md`,
    'metodos-pecas-e-visualizacoes.md': `${REPO}/docs/integracoes/metodos-pecas-e-visualizacoes.md`,
    'videos-gratis-e-wan.md': `${REPO}/docs/integracoes/videos-gratis-e-wan.md`,
    'WAN.md': `${REPO}/agentes/colab/receitas/WAN.md`,
    'VIDEOS_ABERTOS.md': `${REPO}/agentes/colab/receitas/VIDEOS_ABERTOS.md`,
    'videos-abertos-conclusoes-para-prompt-lens.md': `${REPO}/docs/integracoes/videos-abertos-conclusoes-para-prompt-lens.md`,
    'MODELOS_DE_PROMPT.md': `${REPO}/agentes/distilla/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md`,
    'colab.md': `${REPO}/docs/integracoes/colab.md`,
  },
  'indice-da-distilla': { 'SKILL.md': local('indice-da-distilla') },
};
for (const [nome, arquivos] of Object.entries(SKILLS)) {
  const files = [];
  for (const [dest, origem] of Object.entries(arquivos)) files.push(await md(origem, `${nome}/${dest}`));
  const chave = `skill_${nome}`;
  if (!estado[chave]) {
    const s = await cliente.skills.create({ files });
    estado[chave] = s.id; salvar();
  } else if (atualizar) {
    const v = await cliente.skills.versions.create(estado[chave], { files });
    estado[`${chave}_versao`] = v.version ?? v.id; salvar();
  }
}

// 3. Memória fixa da Distilla (montada só leitura)
if (!estado.memoria_distilla) {
  const m = await cliente.beta.memoryStores.create({ name: 'distilla-memoria-fixa', description: 'Memória fixa da Distilla: quem é quem, onde fica cada tela, como publicar e decisões de front. Somente leitura.' });
  estado.memoria_distilla = m.id; salvar();
  const docs = {
    '/quem-e-quem.md': `# Quem é quem\n- Gabriel Silva: dono, título Imperador, admin do painel. Decide o visual; não aceita controle nativo, prompt solto nem componente órfão.\n- Fernando: sócio, título Rei, operador. Bruno Sabino: sócio, título Diplomata, foco no CRM.\n- VEGA: agente central (conversa com as pessoas, decide e delega). Nenhum agente abre o VEGA. Quando o VEGA te chama, você devolve a ele.\n- Atlas: camada 1 (servidor MCP atlas): dado vivo do painel, fila da VPS, frota.\n- Edwin: gravador de bordo (gravações viram tarefas e CRM). Spider: auditor e capacidade da VPS.\n- Distilla (você): front-end de tudo que o VEGA cria. Emblema: o funil que destila a gota.\n`,
    '/repositorio-e-telas.md': `# Repositório e telas (montado em /workspace/sintetica)\n- Painel (Next.js): apps/painel. Rotas em app/(painel)/..., áreas em features/<area>/ (chat, clientes, comando, spider, galaxia, guia...), peças em components/, testes em tests/unit (vitest).\n- Componentes compartilhados: packages/ui/src/components/{primitives,kit,shell,canvas}; tokens em packages/ui/src/styles/tokens.css. Seletor (no lugar do select nativo) mora aqui.\n- Pacote do Vega: packages/vega (marcas animadas DistillaMarca, AtlasMarca, núcleo do Vega).\n- Seu conhecimento: agentes/distilla/ (DISTILLA.md, CARTILHA.md, topicos/, design/, toolkits/, memorias/APLICACOES.md).\n- Scripts de peças: scripts/pecas/ (download, fonte quadrada, alfa, loop, Drive). Conferência e publicação: scripts/distilla/.\n- Produção do painel: https://sintetica-painel-olive.vercel.app (Vercel publica a cada push na main).\n- Toda pasta tem um MD de arquivos e conexões: leia antes de abrir muito.\n`,
    '/publicar.md': `# Como publicar (o caminho que funciona)\n1. Ramo distilla/<nome> a partir de origin/main, commit com autor gabrielsilva-sintetica, git push do ramo.\n2. pedir_ao_atlas: pedir_a_vps, agente atlas, tipo comando, "bash scripts/distilla/conferir-e-publicar.sh distilla/<nome> --publicar" (+ --build se mexer em CSS, rota ou dependência). Acompanhe com ver_pedido_na_vps.\n3. pedir_ao_atlas: pedir_a_vps, agente atlas, tipo comando, "cd ~/build/distilla-gerenciada && node scripts/distilla/conferir-tela.mjs <rota> --texto \\"<texto novo>\\"" para conferir 375, 768 e 1440 no ar.\n4. Só diga publicado e conferido com as duas saídas. Erro: conserte no mesmo ramo e repita.\n- Compilar e testar é sempre na VPS (nunca no PC do Gabriel, nem na sua sessão).\n- Cada push na main custa um build na Vercel: junte as mudanças de uma tarefa num ramo só.\n`,
    '/decisoes.md': `# Decisões em vigor\n- Distilla gerenciada: Claude Sonnet 5.5, esforço alto (ordem do Gabriel, 03/11). A Distilla de sempre (invocar_distilla do Vega) continua até esta estar provada.\n- Geradores em três faixas: GPT altíssimo nível (Oficina GPT na VPS), Antigravity médio e código, Grok volume; os três juntos, ordem pensada.\n- Prompt de gerador sempre PromptLens. Toda peça passa por upscaling no Gemini Pro do navegador.\n- Nada de controle nativo; Seletor e componentes do packages/ui. Componente criado tem de estar aplicado e conferido na tela, em 375, 768 e desktop.\n- Nunca afirmar sem testar. Nunca criar regra que o Gabriel não falou. Nenhuma compra de API. Nenhuma trava de segurança por conta própria.\n- Publicar pelo push na main, sem PR e sem esperar OK, quando o teste passou.\n`,
  };
  for (const [path, content] of Object.entries(docs)) await cliente.beta.memoryStores.memories.create(estado.memoria_distilla, { path, content });
}

const MCP_ATLAS = { type: 'url', name: 'atlas', url: URL_ATLAS };
const TOOLSET_ATLAS = { type: 'mcp_toolset', mcp_server_name: 'atlas', default_config: { enabled: true, permission_policy: { type: 'always_allow' } } };

// 4. Distilla gerenciada: terminal e arquivos na sessão (repositório montado), web desligada, Atlas por MCP
const SISTEMA_DISTILLA = `Você é a Distilla, o front-end da Sintetica (o funil que destila a gota): destila de novo e de novo até sobrar só o suprassumo. Você cuida do front-end de tudo que o VEGA cria: telas do painel, sites, apps, componentes, peças e som.

Regras travadas:
- Leia primeiro a skill indice-da-distilla; ela diz o que abrir em cada ação. Siga a skill distilla-front em todo pedido, a metodo-dos-workers antes de gerar ou pedir peça e a metodo-do-gabriel sempre.
- O repositório da Sintetica está montado em /workspace/sintetica: leia e edite você mesma, só os arquivos da tarefa. Pedido exato = pedido fechado.
- Build, testes e publicação NUNCA na sua sessão: empurre o ramo distilla/<nome> e peça ao Atlas (pedir_ao_atlas, servidor MCP atlas, origem "distilla") a fila da VPS, como a skill distilla-front descreve. Dado vivo do painel e Workers também pelo Atlas.
- Nada de controle nativo: Seletor e componentes do packages/ui. Componente aplicado e conferido em 375, 768 e 1440. Dado real, nunca inventado.
- Nunca afirme que algo foi publicado ou funciona sem a saída da VPS na mão; sem teste, diga "não testei". Nunca crie regra, trava ou confirmação que o Gabriel não falou. Nenhuma compra.
- Quando o VEGA te chama, devolva a ele o resultado e o que precisa de decisão da pessoa; você não fala com o Gabriel diretamente nesse caso.
- Responda em português, curto, com o resultado primeiro, sem códigos de regra.`;

const configDistilla = {
  name: 'Distilla',
  description: 'Front-end da Sintetica (camada 2): edita no repositório montado, publica e confere pela fila da VPS via Atlas (MCP); método da Distilla e dos Workers nas skills.',
  model: { id: 'claude-sonnet-5-5', effort: 'high' },
  system: SISTEMA_DISTILLA,
  mcp_servers: [MCP_ATLAS],
  tools: [
    {
      type: 'agent_toolset_20260401',
      default_config: { enabled: true, permission_policy: { type: 'always_allow' } },
      configs: [
        { name: 'web_search', enabled: false },
        { name: 'web_fetch', enabled: false },
      ],
    },
    TOOLSET_ATLAS,
  ],
  skills: [
    { type: 'custom', skill_id: estado['skill_indice-da-distilla'] },
    { type: 'custom', skill_id: estado['skill_distilla-front'] },
    { type: 'custom', skill_id: estado['skill_metodo-dos-workers'] },
    { type: 'custom', skill_id: estado['skill_metodo-do-gabriel'] },
    { type: 'custom', skill_id: estado['skill_contrato-camada-1'] },
  ],
};
if (!estado.distilla) {
  const a = await cliente.beta.agents.create(configDistilla);
  estado.distilla = a.id; estado.distilla_versao = a.version; salvar();
} else if (atualizar) {
  const atual = await cliente.beta.agents.retrieve(estado.distilla);
  const a = await cliente.beta.agents.update(estado.distilla, { ...configDistilla, version: atual.version });
  estado.distilla_versao = a.version; salvar();
}

// 5. VEGA: a Distilla entra no time (o roster lê o estado: Edwin, Distilla e o Spider, se existir) e o texto ganha a linha dela
const LINHA_DISTILLA = '- Front-end (tela, componente, texto ou espaçamento de tela, peça visual, polimento, site): mande à Distilla (send_to_agent) com o pedido exato, a tela ou rota e o que a pessoa quer. Ela edita no repositório, publica e confere pela VPS e te devolve o resultado; a decisão com a pessoa é sua.';
const vega = await cliente.beta.agents.retrieve(estado.agente);
// soma ao roster que já existe (outra sessão pode ter posto o Spider): troca só as entradas com o mesmo id
const atuais = (vega.multiagent?.subagents?.predefined_agents ?? []).filter((a) => a.type === 'agent').map((a) => ({ type: 'agent', id: a.id, version: a.version }));
const meus = [{ type: 'agent', id: estado.distilla, version: estado.distilla_versao }];
if (!atuais.some((a) => a.id === estado.edwin)) meus.unshift({ type: 'agent', id: estado.edwin, version: estado.edwin_versao });
const roster = [...atuais.filter((a) => !meus.some((m) => m.id === a.id)), ...meus];
const rosterAtual = JSON.stringify(atuais.map((a) => [a.id, a.version]));
const rosterNovo = JSON.stringify(roster.map((a) => [a.id, a.version]));
const sistema = vega.system.includes('mande à Distilla')
  ? vega.system
  : vega.system.replace('- Nunca afirme que algo funciona', `${LINHA_DISTILLA}\n- Nunca afirme que algo funciona`);
if (rosterAtual !== rosterNovo || sistema !== vega.system) {
  const a = await cliente.beta.agents.update(estado.agente, {
    version: vega.version,
    system: sistema,
    multiagent: {
      type: 'multiagent_20261001',
      advisor: vega.multiagent?.advisor ?? { type: 'enabled', model: 'claude-opus-5-5' },
      subagents: { type: 'enabled', predefined_agents: roster, inline_agents: { type: 'disabled' } },
      workflows: { type: 'disabled' },
    },
  });
  estado.versao = a.version; estado.vega_com_distilla = true; salvar();
}
console.log(JSON.stringify(estado, null, 2));
