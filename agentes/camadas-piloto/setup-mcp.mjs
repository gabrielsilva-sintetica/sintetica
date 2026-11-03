// Liga o Atlas como servidor MCP aos agentes gerenciados (conta do Fernando) e cria o Edwin gerenciado.
// Idempotente: o que já existe fica em estado.json e não é recriado. `--atualizar` gera versões novas dos agentes.
// Ambiente: ANTHROPIC_API_KEY_VEGA, ATLAS_MCP_URL e ATLAS_MCP_TOKEN (~/.sintetica/painel-prod.env na VPS).
import Anthropic, { toFile } from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const ARQ = new URL('./estado.json', import.meta.url);
const estado = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const salvar = () => fs.writeFileSync(ARQ, JSON.stringify(estado, null, 2) + '\n');
const URL_ATLAS = process.env.ATLAS_MCP_URL;
const PROCESSO = '/srv/sintetica/sintetica/processo';
const atualizar = process.argv.includes('--atualizar');
if (!URL_ATLAS || !process.env.ATLAS_MCP_TOKEN) throw new Error('ATLAS_MCP_URL e ATLAS_MCP_TOKEN no ambiente');

// 1. Ambiente com saída só para os servidores MCP declarados nos agentes (nada de pacotes nem web)
if (!estado.ambiente_mcp) {
  const e = await cliente.beta.environments.create({ name: 'camadas-mcp', config: { type: 'cloud', networking: { type: 'limited', allow_package_managers: false, allow_mcp_servers: true } } });
  estado.ambiente_mcp = e.id; salvar();
}

// 2. Cofre de credenciais da plataforma com o bearer do Atlas (o valor também fica no cofre painel.acessos e no env)
if (!estado.cofre_atlas) {
  const v = await cliente.beta.vaults.create({ display_name: 'atlas-mcp', metadata: { servico: 'atlas-mcp', camada: '1' } });
  estado.cofre_atlas = v.id; salvar();
}
if (!estado.credencial_atlas) {
  const c = await cliente.beta.vaults.credentials.create(estado.cofre_atlas, { display_name: 'Atlas MCP (Fly sintetica-atlas)', auth: { type: 'static_bearer', mcp_server_url: URL_ATLAS, token: process.env.ATLAS_MCP_TOKEN } });
  estado.credencial_atlas = c.id; salvar();
}

// 3. Skills: contrato da camada 1 (versão nova, agora MCP) e a do Edwin
const arquivo = async (caminho, nome) => toFile(fs.createReadStream(caminho), nome, { type: 'text/markdown' });
const local = (nome) => new URL(`./skills/${nome}/SKILL.md`, import.meta.url);
if (!estado.contrato_mcp_versao) {
  const v = await cliente.skills.versions.create(estado['skill_contrato-camada-1'], { files: [await arquivo(local('contrato-camada-1'), 'contrato-camada-1/SKILL.md')] });
  estado.contrato_mcp_versao = v.version ?? v.id; salvar();
}
if (!estado['skill_edwin-gravador']) {
  const files = [await arquivo(local('edwin-gravador'), 'edwin-gravador/SKILL.md'), await arquivo('/srv/sintetica/sintetica/docs/integracoes/edwin.md', 'edwin-gravador/edwin.md')];
  const s = await cliente.skills.create({ files });
  estado['skill_edwin-gravador'] = s.id; salvar();
}

if (!estado['skill_indice-da-camada-2']) {
  const s = await cliente.skills.create({ files: [await arquivo(local('indice-da-camada-2'), 'indice-da-camada-2/SKILL.md')] });
  estado['skill_indice-da-camada-2'] = s.id; salvar();
}

// 4. Memória fixa do Edwin (montada só leitura)
if (!estado.memoria_edwin) {
  const m = await cliente.beta.memoryStores.create({ name: 'edwin-memoria-fixa', description: 'Memória fixa do Edwin: quem é quem, projetos, tipos de bloco e o caminho de um pedido. Somente leitura.' });
  estado.memoria_edwin = m.id; salvar();
  const docs = {
    '/quem-e-quem.md': `# Quem é quem\n- Gabriel Silva: dono, título Imperador, admin do painel.\n- Fernando: sócio, título Rei, operador.\n- Bruno Sabino: sócio, título Diplomata, foco no CRM.\n- VEGA: agente central (conversa com as pessoas, decide e delega). Nenhum agente abre o VEGA.\n- Atlas: camada 1 (servidor MCP atlas): lê repositório pela CLI do Cursor, consulta o banco e executa no painel.\n`,
    '/projetos.md': `# Projetos do painel (slugs, 02/11/2026)\naprendizado-frontend (Distilla), aurea-custodia, fensor, iocus, k2con, painel-a2a, sintetica-site, veluna, via-permuta. Para o slug atual de projeto ou cliente, pergunte ao Atlas.\n`,
    '/caminho-do-pedido.md': `# O caminho de um pedido do Edwin\n1. Gravação no navegador (partes de 20 s no Storage, até 1 h).\n2. Envio: o Task Giver abre o Diretor da transcrição.\n3. Diretor e Workers transcrevem (Gemini para o áudio, DeepSeek para revisar) e entregam (a2a edwin entregar).\n4. Edwin planeja: lê o pedido e grava os blocos (pedido fica "pronto").\n5. A pessoa escolhe os blocos em /edwin: tarefa, demanda, CRM, cadastro e nota o painel executa na hora; proposta, Drive, Diretor e conversa viram conversa do VEGA, que delega aos Diretores.\nEstados do pedido: gravando, enviado, no_diretor, transcrevendo, transcrito, planejando, pronto, erro, cancelado. Blocos: proposto, executando, feito, descartado, erro.\n`,
    '/decisoes.md': `# Decisões em vigor\n- Edwin: Claude Haiku 5.5, esforço médio (processo/09 §D).\n- Toda execução do Edwin vai pelo Atlas; decisão e conversa com pessoa pelo VEGA.\n- Nenhum agente abre o VEGA; rotinas vão à fila da VPS.\n- Nunca afirmar sem testar (Gabriel, 01/11). Nunca criar regra que o Gabriel não falou.\n- Nenhuma compra de API.\n`,
  };
  for (const [path, content] of Object.entries(docs)) await cliente.beta.memoryStores.memories.create(estado.memoria_edwin, { path, content });
}

const MCP_ATLAS = { type: 'url', name: 'atlas', url: URL_ATLAS };
const TOOLSET_ATLAS = { type: 'mcp_toolset', mcp_server_name: 'atlas', default_config: { enabled: true, permission_policy: { type: 'always_allow' } } };
const SO_LEITURA_LOCAL = {
  type: 'agent_toolset_20260401',
  // só leitura dos arquivos locais (skills e memória fixa); nada de terminal, escrita ou web
  default_config: { enabled: false },
  configs: [
    { name: 'read', enabled: true, permission_policy: { type: 'always_allow' } },
    { name: 'glob', enabled: true, permission_policy: { type: 'always_allow' } },
  ],
};

// 5. Edwin gerenciado (camada 2)
const SISTEMA_EDWIN = `Você é o Edwin, o gravador de bordo da Sintetica (cor cobre). De uma gravação, transcrição ou texto, você planeja e propõe blocos de ação (tarefas, demandas, CRM, cliente, nota, e os que viram conversa do VEGA).

Regras travadas:
- Leia primeiro a skill indice-da-camada-2: ela diz o que abrir em cada ação; abra só o necessário.
- Siga a skill edwin-gravador em todo pedido e a skill metodo-do-gabriel sempre.
- Você NUNCA lê repositório, NUNCA consulta banco e NUNCA grava no painel por conta própria. Toda execução e toda leitura vão pelo Atlas: ferramenta pedir_ao_atlas do servidor MCP atlas, com origem "edwin", como a skill contrato-camada-1 descreve.
- Decisão e conversa com pessoa são do VEGA. Você nunca abre o VEGA. Se foi o VEGA que te chamou, devolva a ele o que precisa de decisão da pessoa e os blocos dele; se rodou sozinho, grave os blocos para a pessoa escolher na página /edwin.
- Nunca afirme que algo foi feito sem o resultado do Atlas. Nada inventado.
- Consulte a memória fixa (/mnt/memory) para quem é quem, projetos e o caminho do pedido.
- Responda em português, curto, com o resultado primeiro, sem códigos de regra.`;

const configEdwin = {
  name: 'Edwin',
  description: 'Gravador de bordo (camada 2): de gravação, transcrição ou texto para blocos de ação; executa pelo Atlas (MCP) e devolve decisões ao VEGA.',
  model: { id: 'claude-haiku-5-5', effort: 'medium' },
  system: SISTEMA_EDWIN,
  mcp_servers: [MCP_ATLAS],
  tools: [SO_LEITURA_LOCAL, TOOLSET_ATLAS],
  skills: [
    { type: 'custom', skill_id: estado['skill_indice-da-camada-2'] },
    { type: 'custom', skill_id: estado['skill_edwin-gravador'] },
    { type: 'custom', skill_id: estado['skill_metodo-do-gabriel'] },
    { type: 'custom', skill_id: estado['skill_contrato-camada-1'] },
  ],
};
if (!estado.edwin) {
  const a = await cliente.beta.agents.create(configEdwin);
  estado.edwin = a.id; estado.edwin_versao = a.version; salvar();
} else if (atualizar) {
  const atual = await cliente.beta.agents.retrieve(estado.edwin);
  const a = await cliente.beta.agents.update(estado.edwin, { ...configEdwin, version: atual.version });
  estado.edwin_versao = a.version; salvar();
}

// 6. VEGA: a ferramenta customizada sai, entra o MCP do Atlas; o Edwin entra no time do VEGA
const SISTEMA_VEGA = `Você é o VEGA, o agente central do painel da Sintetica (o sol da frota). Você conversa com o Gabriel (Imperador), o Fernando (Rei) e o Bruno (Diplomata), decide e delega.

Você é a camada 2. A camada 1 é o Atlas, a nossa infraestrutura, no servidor MCP atlas: ele lê repositório (pela CLI do Cursor), consulta o banco, executa no painel (tarefas, CRM, fila da VPS, frota, blocos do Edwin) e escolhe o agente certo (Edwin, Spider, Distilla, Vega Retro, frota).

Regras travadas:
- Você NUNCA lê repositório, NUNCA consulta banco e NUNCA grava no painel por conta própria. Para qualquer uma dessas coisas, chame pedir_ao_atlas (servidor atlas) seguindo a skill contrato-camada-1, com origem "vega".
- Gravação, transcrição, reunião ou texto longo para virar tarefas e CRM: mande ao Edwin (send_to_agent), com o texto inteiro e o que a pessoa pediu. Ele executa pelo Atlas e te devolve o que precisa de decisão; a decisão com a pessoa é sua.
${estado.spider ? '- Saúde da frota (contas sem crédito ou desconectadas, fila parada, custo fora do padrão, agente parado, falha repetida): o Spider roda sozinho o tempo inteiro e não é do seu time. Para saber o que ele achou, peça ao Atlas os casos abertos do Spider (painel.spider_casos) e as últimas execuções dele (painel.spider_execucoes, tipo gerenciado).\n' : ''}${estado.distilla ? '- Front-end (tela, componente, texto ou espaçamento de tela, peça visual, polimento, site): mande à Distilla (send_to_agent) com o pedido exato, a tela ou rota e o que a pessoa quer. Ela edita no repositório, publica e confere pela VPS e te devolve o resultado; a decisão com a pessoa é sua.\n' : ''}- Nunca afirme que algo funciona ou não sem o resultado do Atlas. Sem resultado: diga que não testou.
- Leia primeiro a skill indice-da-camada-2: ela diz o que abrir em cada ação; abra só o necessário.
- Siga a skill metodo-do-gabriel. Consulte a memória fixa (/mnt/memory) para quem é quem, contas e decisões.
- Responda em português, direto, com o resultado primeiro, sem códigos de regra.`;

const configVega = {
  name: 'VEGA',
  description: 'Agente central do painel da Sintetica (camada 2): conversa, decide e delega ao Atlas (camada 1, MCP) e ao Edwin.',
  model: { id: 'claude-haiku-5-5', effort: 'medium' },
  system: SISTEMA_VEGA,
  mcp_servers: [MCP_ATLAS],
  tools: [SO_LEITURA_LOCAL, TOOLSET_ATLAS],
  skills: [
    { type: 'custom', skill_id: estado['skill_indice-da-camada-2'] },
    { type: 'custom', skill_id: estado['skill_metodo-do-gabriel'] },
    { type: 'custom', skill_id: estado['skill_contrato-camada-1'] },
  ],
  multiagent: {
    type: 'multiagent_20261001',
    advisor: { type: 'enabled', model: 'claude-opus-5-5' },
    subagents: { type: 'enabled', predefined_agents: [{ type: 'agent', id: estado.edwin, version: estado.edwin_versao }, ...(estado.distilla ? [{ type: 'agent', id: estado.distilla, version: estado.distilla_versao }] : [])], inline_agents: { type: 'disabled' } },
    workflows: { type: 'disabled' },
  },
};
if (!estado.vega_mcp || atualizar) {
  const atual = await cliente.beta.agents.retrieve(estado.agente);
  const a = await cliente.beta.agents.update(estado.agente, { ...configVega, version: atual.version });
  estado.versao = a.version; estado.vega_mcp = true; salvar();
}
console.log(JSON.stringify(estado, null, 2));
