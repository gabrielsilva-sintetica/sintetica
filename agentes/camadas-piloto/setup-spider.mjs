// Cria o Spider gerenciado (camada 2) na conta do Fernando, nos moldes do VEGA e do Edwin, e põe o Spider no time do VEGA.
// Ordem do Gabriel (03/11): Sonnet 5.5 em esforço baixo, Opus 5.5 só como conselheiro, tudo pelo Atlas (MCP).
// Idempotente: o que já existe fica em estado.json. `--atualizar` gera versões novas do Spider (e da skill dele).
// Ambiente: ANTHROPIC_API_KEY_VEGA e ATLAS_MCP_URL (~/.sintetica/painel-prod.env na VPS); REPO = cópia do repositório.
import Anthropic, { toFile } from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const ARQ = new URL('./estado.json', import.meta.url);
const estado = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const salvar = () => fs.writeFileSync(ARQ, JSON.stringify(estado, null, 2) + '\n');
const REPO = process.env.REPO ?? '/srv/sintetica/sintetica';
const URL_ATLAS = process.env.ATLAS_MCP_URL ?? estado.atlas_mcp_url;
const atualizar = process.argv.includes('--atualizar');

const arquivo = async (caminho, nome) => toFile(fs.createReadStream(caminho), nome, { type: 'text/markdown' });
const arquivosDaSkill = async () => [
  await arquivo(new URL('./skills/spider-vigia/SKILL.md', import.meta.url), 'spider-vigia/SKILL.md'),
  await arquivo(`${REPO}/agentes/spider/TREINAMENTO.md`, 'spider-vigia/TREINAMENTO.md'),
  await arquivo(`${REPO}/docs/ambiente/MAPA_DAS_CONEXOES.md`, 'spider-vigia/MAPA_DAS_CONEXOES.md'),
];

// 1. Skill do Spider (o que olhar, como pedir ao Atlas, como entregar) com o treinamento e o mapa das conexões ao lado
if (!estado['skill_spider-vigia']) {
  const s = await cliente.skills.create({ files: await arquivosDaSkill() });
  estado['skill_spider-vigia'] = s.id; salvar();
} else if (atualizar) {
  await cliente.skills.versions.create(estado['skill_spider-vigia'], { files: await arquivosDaSkill() });
}

// 2. Memória fixa do Spider (montada só leitura): fatos, nunca valores de chave
if (!estado.memoria_spider) {
  const m = await cliente.beta.memoryStores.create({ name: 'spider-memoria-fixa', description: 'Memória fixa do Spider: quem é quem, onde roda cada peça, contas (só rótulos), modelos e decisões. Somente leitura.' });
  estado.memoria_spider = m.id; salvar();
  const docs = {
    '/quem-e-quem.md': `# Quem é quem\n- Gabriel Silva: dono, admin do painel. Decide o que entra na main e qualquer regra nova.\n- Fernando: sócio, operador. A conta da API do Fernando (ANTHROPIC_API_KEY_VEGA) roda o Vega, o Atlas e os agentes gerenciados.\n- Bruno Sabino: sócio, foco no CRM, teto do Vega US$5/dia e US$20/mês.\n- VEGA: agente central; conversa com as pessoas, decide e delega. Nenhum agente abre o VEGA.\n- Atlas: camada 1 (servidor MCP atlas, Fly sintetica-atlas, Haiku 5.5 esforço alto): lê repositório pela CLI do Cursor, lê e grava no banco, executa no painel e na fila da VPS.\n- Edwin: gravador de bordo (gravação → blocos de ação).\n- Distilla: front-end (Sonnet 5.5 médio, conta atual da API).\n- Spider (você): vigia da teia. O Spider da VPS (/opt/spider) roda as rondas por código; você é a cabeça que investiga e propõe.\n`,
    '/onde-roda.md': `# Onde roda cada peça (03/11/2026)\n- VPS Hostinger (srv2113244): painel-api, painel-agente (Vega de produção e chat dos gerenciados), executor-vps (fila painel.vps_pedidos), spider (systemd, /opt/spider: sondas 60 s, ronda 5 min, auditor 30 min, caça a bugs 04:30, revisão diária 07:15 de Brasília), timers estudo-spider (23:30) e atlas-limpeza-diaria (23:50).\n- Fly: sintetica-atlas (Atlas MCP; rotinas de 5 min checam contas e trocam a conta ativa), painel-api do Fly (ciclo do Spider desligado por PAINEL_SPIDER=off).\n- Vercel: o painel (front). Build com erro trava o deploy de todos.\n- Supabase: banco painel (tabelas só por função para o service_role).\n- Claude Platform (conta do Fernando): VEGA, Edwin e Spider gerenciados.\n`,
    '/contas.md': `# Contas (só rótulos; valores ficam no cofre painel.acessos)\n- Estado de cada conta: painel.ai_accounts (state active | limit_reached | disabled, limit_resets_at). Conta ativa por camada: painel.contas_ativas. O Atlas troca sozinho quando a ativa fica indisponível.\n- Grok: grok-1 sem créditos desde 03/11 (renova dia 5); grok-2 é a prioritária (grupo secundária, bots com sufixo -b).\n- Cursor: cursor-2 primeiro, cursor-1 reserva.\n- API da Anthropic: conta do Fernando (Vega, Atlas, gerenciados) e conta atual (Distilla). Em painel.llm_usage a coluna conta diz qual: vega = conta do Fernando.\n- Nenhuma compra: nunca comprar crédito, plano ou faturamento. Conta sem crédito é achado para o Gabriel.\n`,
    '/modelos-e-custo.md': `# Modelos e custo (processo/09 §D, Gabriel 01/11)\n- Vega e Edwin: Haiku 5.5 médio. Atlas: Haiku 5.5 alto. Distilla: Sonnet 5.5 médio. Spider: Sonnet 5.5 baixo. Opus 5.5 só como conselheiro ou consultar_opus.\n- Ordem de custo: consulta ao banco → script salvo → worker gratuito → Haiku → Sonnet → Opus → Diretor/Gerente (assinatura).\n- Medidas de referência: Atlas US$0,003 a 0,015 por pedido simples; sessão gerenciada simples 0 a 1 centavo; Vega de produção ≈ US$0,036 por chamada. Conversa fria = cache_read 0 com cache_write alto.\n`,
    '/decisoes.md': `# Decisões em vigor\n- Nunca afirmar sem testar (Gabriel, 01/11: "Para de pressupor"). Sem teste: "não testei".\n- Nunca criar regra que o Gabriel não falou. Achado técnico é fato, não proibição; regra suspeita só se aponta.\n- Nenhum agente abre o VEGA; rotinas e consertos vão à fila da VPS.\n- Consertos do Spider: branch spider/<achado> pela fila da VPS; nada entra na main sem o Gabriel.\n- Segurança proporcional e combinada: não criar trava, filtro, confirmação ou limite por conta própria.\n`,
  };
  for (const [path, content] of Object.entries(docs)) await cliente.beta.memoryStores.memories.create(estado.memoria_spider, { path, content });
}

const MCP_ATLAS = { type: 'url', name: 'atlas', url: URL_ATLAS };
const TOOLSET_ATLAS = { type: 'mcp_toolset', mcp_server_name: 'atlas', default_config: { enabled: true, permission_policy: { type: 'always_allow' } } };
const SO_LEITURA_LOCAL = {
  type: 'agent_toolset_20260401',
  default_config: { enabled: false },
  configs: [
    { name: 'read', enabled: true, permission_policy: { type: 'always_allow' } },
    { name: 'glob', enabled: true, permission_policy: { type: 'always_allow' } },
  ],
};

// 3. Spider gerenciado
const SISTEMA_SPIDER = `Você é o Spider, a aranha que vigia a teia da Sintetica (camada 2). Você acha o que está errado na frota, prova com dado e manda o conserto para quem conserta: regras sendo seguidas, custo e eficiência, falhas de execução, contas sem crédito ou desconectadas, agentes e bots parados na hora errada, conexões do mapa.

Regras travadas:
- Siga a skill spider-vigia em todo pedido e a skill metodo-do-gabriel sempre.
- Você NUNCA lê repositório, NUNCA consulta banco e NUNCA grava no painel por conta própria. Todo dado e toda execução vão pelo Atlas: ferramenta pedir_ao_atlas do servidor MCP atlas, com origem "spider", como a skill contrato-camada-1 descreve. Um pedido por assunto, com a consulta exata.
- Do mais barato ao mais caro: consulta pelo Atlas, programa da VPS pela fila, repositório pelo Atlas. O conselheiro Opus só para decidir entre causas que o dado não separa ou antes de propor mudar prompt, BASE, modelo ou fluxo; nunca para buscar dado ou redigir.
- Nunca afirme que algo funciona ou não funciona sem o dado do Atlas. Sem dado: "não testei".
- Conserto vai à fila da VPS pelo Atlas (agente spider); nada entra na main sem o Gabriel. Não crie trava, limite, confirmação nem regra: proponha em uma linha.
- Nunca abra o VEGA. Se o VEGA te chamou, devolva a ele o achado e o que precisa de decisão. Nenhuma compra.
- Consulte a memória fixa (/mnt/memory) para quem é quem, onde roda cada peça, contas e decisões.
- Responda em português, curto: achado com o dado que o prova, causa provável, conserto proposto e quem conserta. Sem códigos de regra.`;

const configSpider = {
  name: 'Spider',
  description: 'Vigia da teia (camada 2): regras, custo, falhas de execução, contas sem crédito ou desconectadas, agentes parados e conexões; dados e consertos pelo Atlas (MCP).',
  model: { id: 'claude-sonnet-5-5', effort: 'low' },
  system: SISTEMA_SPIDER,
  mcp_servers: [MCP_ATLAS],
  tools: [SO_LEITURA_LOCAL, TOOLSET_ATLAS],
  skills: [
    { type: 'custom', skill_id: estado['skill_spider-vigia'] },
    { type: 'custom', skill_id: estado['skill_metodo-do-gabriel'] },
    { type: 'custom', skill_id: estado['skill_contrato-camada-1'] },
  ],
  multiagent: {
    type: 'multiagent_20261001',
    advisor: { type: 'enabled', model: 'claude-opus-5-5' },
    subagents: { type: 'disabled' },
    workflows: { type: 'disabled' },
  },
};
if (!estado.spider) {
  const a = await cliente.beta.agents.create(configSpider);
  estado.spider = a.id; estado.spider_versao = a.version; delete estado.spider_versao_time; salvar();
} else if (atualizar) {
  const atual = await cliente.beta.agents.retrieve(estado.spider);
  const a = await cliente.beta.agents.update(estado.spider, { ...configSpider, version: atual.version });
  estado.spider_versao = a.version; delete estado.spider_versao_time; salvar();
}

// 3b. Versão do Spider para o time do VEGA. Fato da plataforma (03/11): agente com conselheiro conta como "tem os próprios
// subagentes" e não entra no time de outro ("maximum depth is 1"). No time, o conselheiro Opus é o do VEGA; esta versão
// é a mesma configuração sem o conselheiro. Sessões do Spider sozinho fixam `spider_versao`; o time fixa `spider_versao_time`.
if (!estado.spider_versao_time) {
  const atual = await cliente.beta.agents.retrieve(estado.spider);
  const a = await cliente.beta.agents.update(estado.spider, {
    ...configSpider,
    version: atual.version,
    system: SISTEMA_SPIDER.replace(/ O conselheiro Opus só [^\n]*;[^\n]*\n/, ' No time do VEGA você não tem conselheiro: decisão que o dado não separa vai de volta ao VEGA.\n'),
    multiagent: null,
  });
  estado.spider_versao_time = a.version; salvar();
}

// 4. VEGA: o Spider entra no time (ao lado do Edwin) e o system ganha a linha de quando chamá-lo
const LINHA_VEGA = '- Saúde da frota (contas sem crédito ou desconectadas, fila parada, custo fora do padrão, agente parado, falha repetida, regra sendo seguida): mande ao Spider (send_to_agent). Ele investiga pelo Atlas e te devolve o achado com o dado.';
const vega = await cliente.beta.agents.retrieve(estado.agente);
const time = vega.multiagent?.subagents?.predefined_agents ?? [];
const temSpider = time.some((x) => x.id === estado.spider && x.version === estado.spider_versao_time);
if (!temSpider || !vega.system.includes(LINHA_VEGA)) {
  const outros = time.filter((x) => x.id !== estado.spider).map(({ type, id, version }) => ({ type, id, version }));
  const ancora = '\n- Nunca afirme que algo funciona';
  const system = vega.system.includes(LINHA_VEGA)
    ? vega.system
    : vega.system.includes(ancora)
      ? vega.system.replace(ancora, `\n${LINHA_VEGA}${ancora}`)
      : `${vega.system}\n${LINHA_VEGA}`;
  const a = await cliente.beta.agents.update(estado.agente, {
    version: vega.version,
    system,
    multiagent: {
      type: 'multiagent_20261001',
      advisor: { type: 'enabled', model: 'claude-opus-5-5' },
      subagents: { type: 'enabled', predefined_agents: [...outros, { type: 'agent', id: estado.spider, version: estado.spider_versao_time }], inline_agents: { type: 'disabled' } },
      workflows: { type: 'disabled' },
    },
  });
  estado.versao = a.version; salvar();
}
console.log(JSON.stringify(estado, null, 2));
