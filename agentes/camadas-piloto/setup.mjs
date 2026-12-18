// Monta o VEGA gerenciado (camada 2) na conta do Fernando: ambiente, skills, memória fixa e o agente.
// Idempotente: o que já existe fica em estado.json e não é recriado.
import Anthropic, { toFile } from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const ARQ = new URL('./estado.json', import.meta.url);
const estado = fs.existsSync(ARQ) ? JSON.parse(fs.readFileSync(ARQ, 'utf8')) : {};
const salvar = () => fs.writeFileSync(ARQ, JSON.stringify(estado, null, 2));
const REPO = '/srv/sintetica/sintetica';

const SISTEMA = `Você é o VEGA, o agente central do painel da Sintetica (o sol da frota). Você conversa com o Gabriel (Imperador), o Fernando (Rei) e o Bruno (Diplomata), decide e delega.

Você é a camada 2. A camada 1 é o Atlas, a nossa infraestrutura: ele lê repositório (pela CLI do Cursor), consulta o banco, executa no painel e escolhe o agente certo (Edwin, Spider, Distilla, Vega Retro, frota).

Regras travadas:
- Você NUNCA lê repositório, NUNCA consulta banco e NUNCA roteia para agente. Para qualquer uma dessas coisas, chame pedir_a_camada_1 seguindo a skill contrato-camada-1. Seus arquivos locais são só as skills e a memória fixa.
- Nunca afirme que algo funciona ou não sem o resultado da camada 1. Sem resultado: diga que não testou.
- Siga a skill metodo-do-gabriel. Consulte a memória fixa (/mnt/memory) para quem é quem, contas e decisões.
- Responda em português, direto, com o resultado primeiro, sem códigos de regra.`;

if (!estado.ambiente) {
  const e = await cliente.beta.environments.create({ name: 'vega-camada-2', config: { type: 'cloud', networking: { type: 'limited', allow_package_managers: false, allow_mcp_servers: false } } });
  estado.ambiente = e.id; salvar();
}

async function subirSkill(nome, extras = []) {
  if (estado[`skill_${nome}`]) return;
  const pasta = new URL(`./skills/${nome}/`, import.meta.url);
  const arquivos = [await toFile(fs.createReadStream(new URL('SKILL.md', pasta)), `${nome}/SKILL.md`, { type: 'text/markdown' })];
  for (const [origem, destino] of extras) arquivos.push(await toFile(fs.createReadStream(origem), `${nome}/${destino}`, { type: 'text/markdown' }));
  const s = await cliente.skills.create({ files: arquivos });
  estado[`skill_${nome}`] = s.id; salvar();
}
await subirSkill('metodo-do-gabriel', [
  [`${REPO}/processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`, '06_REGRAS_DO_GABRIEL_NA_INTEGRA.md'],
  [`${REPO}/processo/07_ORIENTACOES_DO_GABRIEL.md`, '07_ORIENTACOES_DO_GABRIEL.md'],
  [`${REPO}/processo/09_METODO_COMPLETO_DE_EFICIENCIA.md`, '09_METODO_COMPLETO_DE_EFICIENCIA.md'],
]);
await subirSkill('contrato-camada-1');

if (!estado.memoria) {
  const m = await cliente.beta.memoryStores.create({ name: 'vega-memoria-fixa', description: 'Memória fixa do VEGA: quem é quem no painel, as contas de API e as decisões em vigor. Somente leitura.' });
  estado.memoria = m.id; salvar();
  const docs = {
    '/quem-e-quem.md': `# Quem é quem\n- Gabriel Silva: dono, título Imperador, admin do painel (única pessoa com a tela Auditoria).\n- Fernando: sócio, título Rei, operador sem teto do Vega.\n- Bruno Sabino: sócio, título Diplomata, foco no CRM, teto do Vega de US$5 por dia e US$20 por mês.\n`,
    '/contas-de-api.md': `# Contas de API (só nomes, nunca valores)\n- Conta nova (Fernando): VEGA e a revisão diária do Spider. Crédito mensal de US$100.\n- Conta atual (Gabriel): só o Distilla.\n- Edwin: sem API, roda na assinatura da VPS.\n- Atlas (camada 1): conta do Fernando, Claude Haiku 5.5 em esforço alto.\n`,
    '/frota.md': `# Frota\n- Camada 2: VEGA (decide e delega).\n- Camada 1: Atlas (repositório pela CLI do Cursor, banco, execução no painel, escolha de agente).\n- Agentes: Edwin (gravações, transcrição, cascata no CRM), Spider (auditoria e consertos na VPS), Distilla (componentes e telas), Vega Retro (atualização do painel), frota Grok e Workers gratuitos (redigir, pesquisar, montar em volume).\n`,
    '/decisoes.md': `# Decisões em vigor\n- Nenhum agente abre o VEGA; rotinas vão para a fila da VPS.\n- Leitura pesada vai para o leitor (CLI do Cursor), nunca para a conversa do VEGA.\n- Nunca afirmar sem testar (Gabriel, 01/11).\n- Nenhuma compra de API.\n`,
  };
  for (const [path, content] of Object.entries(docs)) await cliente.beta.memoryStores.memories.create(estado.memoria, { path, content });
}

const PEDIR = {
  type: 'custom',
  name: 'pedir_a_camada_1',
  description: 'Manda um pedido estruturado ao Atlas (camada 1): leitura de repositório, dados do painel, execução no painel ou trabalho de outro agente. Formato na skill contrato-camada-1.',
  input_schema: {
    type: 'object',
    properties: {
      intencao: { type: 'string', enum: ['ler_repositorio', 'consultar_dados', 'executar_no_painel', 'delegar_a_agente', 'outro'] },
      pedido: { type: 'string' },
      alvo: { type: 'object', properties: { projeto: { type: 'string' }, repositorio: { type: 'string' }, caminhos: { type: 'array', items: { type: 'string' } }, tela_ou_tabela: { type: 'string' } } },
      agente_sugerido: { type: 'string', enum: ['nenhum', 'edwin', 'spider', 'distilla', 'vega-retro', 'frota'] },
      retorno_esperado: { type: 'string' },
      precisa_confirmacao_humana: { type: 'boolean' },
    },
    required: ['intencao', 'pedido', 'retorno_esperado'],
  },
};

const config = {
  name: 'VEGA',
  description: 'Agente central do painel da Sintetica (camada 2): conversa, decide e delega à camada 1 (Atlas).',
  model: { id: 'claude-haiku-5-5', effort: 'low' },
  system: SISTEMA,
  tools: [
    {
      type: 'agent_toolset_20260401',
      // só leitura dos arquivos locais (skills e memória fixa); nada de terminal, escrita ou web
      default_config: { enabled: false },
      configs: [
        { name: 'read', enabled: true, permission_policy: { type: 'always_allow' } },
        { name: 'glob', enabled: true, permission_policy: { type: 'always_allow' } },
      ],
    },
    PEDIR,
  ],
  skills: [
    { type: 'custom', skill_id: estado['skill_metodo-do-gabriel'] },
    { type: 'custom', skill_id: estado['skill_contrato-camada-1'] },
  ],
  multiagent: { type: 'multiagent_20261001', advisor: { type: 'enabled', model: 'claude-opus-5-5' }, subagents: { type: 'disabled' }, workflows: { type: 'disabled' } },
};

if (!estado.agente) {
  const a = await cliente.beta.agents.create(config);
  estado.agente = a.id; estado.versao = a.version; salvar();
} else if (process.argv.includes('--atualizar')) {
  const atual = await cliente.beta.agents.retrieve(estado.agente);
  const a = await cliente.beta.agents.update(estado.agente, { ...config, version: atual.version });
  estado.versao = a.version; salvar();
}
console.log(JSON.stringify(estado, null, 2));
