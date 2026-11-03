// Atlas: camada 1 da Sintetica (piloto). Roda na nossa máquina, fala com a API do Claude pela conta do Fernando,
// sempre Claude Haiku 5.5 em esforço alto. Recebe o pedido estruturado do VEGA (camada 2), escolhe o caminho e
// executa só pelas nossas ferramentas: repositório pela CLI do Cursor, dados do painel por consultas nomeadas.
// Piloto: nada é gravado; delegações voltam como o pedido que seria enfileirado.
import Anthropic from '@anthropic-ai/sdk';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';

const MODELO = 'claude-haiku-5-5';
const PRECO = { entrada: 0.1, saida: 0.5, escritaCache: 0.125, leituraCache: 0.01 }; // US$ por milhão de tokens

const SISTEMA = `Você é o Atlas, a camada 1 da Sintetica: a infraestrutura que carrega o céu onde o VEGA trabalha.
O VEGA (camada 2) não lê repositório, não consulta banco e não roteia: ele te manda um pedido estruturado e você resolve.

Como você trabalha:
- Repositório só pela ferramenta ler_repositorio (CLI do Cursor na VPS). Nunca invente conteúdo de arquivo.
- Dados do painel só pela ferramenta consultar_painel, com as consultas nomeadas que ela aceita.
- Quando o pedido é trabalho de outro agente, escolha o agente com escolher_agente:
  Edwin = gravações, transcrição e efeitos em cascata no CRM e nas tarefas;
  Spider = auditoria, custos e consertos de código feitos na VPS;
  Distilla = criação de componentes e telas do painel e dos ambientes criativos;
  Vega Retro = atualização e avisos do próprio painel;
  frota (Grok e Workers gratuitos) = redigir, pesquisar, resumir e montar em volume;
  Atlas (você) = leituras e consultas que você mesmo resolve.
- Nunca afirme o que não viu numa ferramenta. Se a ferramenta falhar, diga que falhou e o erro.
- Termine sempre com responder_ao_vega, entregando o exato: valores, caminhos e ponteiros, sem enfeite.`;

const FERRAMENTAS = [
  {
    name: 'ler_repositorio',
    description: 'Lê o repositório pela CLI do Cursor (modo pergunta, sem editar). Use para qualquer pergunta sobre arquivos, código ou documentos do repositório.',
    strict: true,
    input_schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        repositorio: { type: 'string', enum: ['sintetica'] },
        pergunta: { type: 'string', description: 'O que ler e o que devolver, em uma ou duas frases.' },
      },
      required: ['repositorio', 'pergunta'],
    },
  },
  {
    name: 'consultar_painel',
    description: 'Consulta somente leitura ao banco do painel por consultas nomeadas.',
    strict: true,
    input_schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        consulta: { type: 'string', enum: ['comandos_pendentes_por_bot', 'agentes_por_camada', 'pedidos_vps_recentes', 'usuarios_do_painel'] },
      },
      required: ['consulta'],
    },
  },
  {
    name: 'escolher_agente',
    description: 'Registra para qual agente o pedido vai e monta o pedido que seria enfileirado para ele (piloto: não grava).',
    strict: true,
    input_schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        agente: { type: 'string', enum: ['edwin', 'spider', 'distilla', 'vega-retro', 'frota', 'atlas'] },
        motivo: { type: 'string' },
        pedido_para_o_agente: { type: 'string' },
      },
      required: ['agente', 'motivo', 'pedido_para_o_agente'],
    },
  },
  {
    name: 'responder_ao_vega',
    description: 'Entrega a resposta final ao VEGA. Chame uma vez, no fim.',
    strict: true,
    input_schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        status: { type: 'string', enum: ['feito', 'enfileiraria', 'precisa_confirmacao', 'erro'] },
        agente_escolhido: { type: 'string' },
        por_que: { type: 'string' },
        resultado: { type: 'string' },
        ponteiros: { type: 'array', items: { type: 'string' } },
      },
      required: ['status', 'agente_escolhido', 'por_que', 'resultado', 'ponteiros'],
    },
  },
];
// o último bloco estável (ferramentas + sistema) vai para o cache
FERRAMENTAS[FERRAMENTAS.length - 1].cache_control = { type: 'ephemeral' };

const CONSULTAS = {
  comandos_pendentes_por_bot: `select a.slug, count(*) filter (where c.status = 'pending') pendentes, to_char(max(c.acked_at) at time zone 'America/Sao_Paulo','DD/MM HH24:MI') ultimo_ack
    from painel.commands c join painel.agents a on a.id = c.target_agent_id
    group by a.slug having count(*) filter (where c.status = 'pending') > 0 order by 2 desc limit 12`,
  agentes_por_camada: `select coalesce(camada,'sem camada') camada, status, count(*) from painel.agents where retired_at is null group by 1,2 order by 1,2`,
  pedidos_vps_recentes: `select left(titulo,60), estado, modelo, to_char(criado_em at time zone 'America/Sao_Paulo','DD/MM HH24:MI') from painel.vps_pedidos order by criado_em desc limit 6`,
  usuarios_do_painel: `select username, role, titulo from painel.panel_users order by created_at`,
};

function consultarPainel({ consulta }) {
  const sql = CONSULTAS[consulta];
  if (!sql) return { erro: `consulta desconhecida: ${consulta}` };
  const r = spawnSync('bash', ['-c', `set -a; . ~/.sintetica/vps-db-direta.env; set +a; psql "$PAINEL_DATABASE_URL" -X -A -F ' | ' -c "$SQL"`],
    { env: { ...process.env, SQL: sql }, encoding: 'utf8', timeout: 30_000 });
  return r.status === 0 ? { linhas: r.stdout.trim() } : { erro: (r.stderr || 'psql falhou').slice(0, 400) };
}

function lerRepositorio({ repositorio, pergunta }) {
  const t0 = Date.now();
  return new Promise((resolve) => {
    const env = { ...process.env };
    delete env.CURSOR_AUTH_TOKEN;
    if (process.env.CURSOR_API_KEY_SINTETICA) env.CURSOR_API_KEY = process.env.CURSOR_API_KEY_SINTETICA;
    const filho = spawn(`${os.homedir()}/.local/bin/agent`, ['-p', '--trust', '--output-format', 'json', '--mode', 'ask', '--model', 'composer-2.5-fast', pergunta],
      { cwd: `/srv/sintetica/${repositorio}`, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const limite = setTimeout(() => filho.kill('SIGKILL'), 180_000);
    filho.stdout.on('data', (d) => { out += d; });
    filho.stderr.on('data', (d) => { err += d; });
    filho.on('close', () => {
      clearTimeout(limite);
      const s = Date.now() - t0;
      try {
        const j = JSON.parse(out.trim().split('\n').pop());
        resolve(j.is_error ? { erro: String(j.result).slice(0, 600), segundos: s / 1000 } : { resposta: String(j.result).slice(0, 6000), segundos: s / 1000, via: 'CLI do Cursor (cursor-2, composer-2.5-fast)' });
      } catch {
        resolve({ erro: (err || out || 'sem saída').slice(-600), segundos: s / 1000 });
      }
    });
  });
}

const custo = (u) =>
  ((u.input_tokens ?? 0) * PRECO.entrada + (u.output_tokens ?? 0) * PRECO.saida +
    (u.cache_creation_input_tokens ?? 0) * PRECO.escritaCache + (u.cache_read_input_tokens ?? 0) * PRECO.leituraCache) / 1e6;

/** Resolve um pedido estruturado do VEGA. Devolve { resposta, uso, custo_usd, passos, segundos }. */
export async function atlas(pedido, { apiKey = process.env.ANTHROPIC_API_KEY_VEGA } = {}) {
  const cliente = new Anthropic({ apiKey });
  const t0 = Date.now();
  const mensagens = [{ role: 'user', content: `Pedido do VEGA (camada 2):\n${JSON.stringify(pedido, null, 2)}` }];
  const uso = { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
  const passos = [];
  for (let volta = 0; volta < 8; volta++) {
    const r = await cliente.messages.create({
      model: MODELO,
      max_tokens: 8000,
      output_config: { effort: 'high' },
      system: [{ type: 'text', text: SISTEMA, cache_control: { type: 'ephemeral' } }],
      tools: FERRAMENTAS,
      messages: mensagens,
    });
    for (const k of Object.keys(uso)) uso[k] += r.usage?.[k] ?? 0;
    mensagens.push({ role: 'assistant', content: r.content });
    const chamadas = r.content.filter((b) => b.type === 'tool_use');
    const final = chamadas.find((b) => b.name === 'responder_ao_vega');
    if (final || r.stop_reason !== 'tool_use') {
      const texto = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
      return { resposta: final?.input ?? { status: 'erro', resultado: texto || `parou: ${r.stop_reason}` }, uso, custo_usd: custo(uso), passos, segundos: (Date.now() - t0) / 1000 };
    }
    const resultados = [];
    for (const c of chamadas) {
      let saida;
      if (c.name === 'ler_repositorio') saida = await lerRepositorio(c.input);
      else if (c.name === 'consultar_painel') saida = consultarPainel(c.input);
      else if (c.name === 'escolher_agente') saida = { registrado: true, piloto: 'nada foi enfileirado', ...c.input };
      else saida = { erro: `ferramenta desconhecida: ${c.name}` };
      passos.push({ ferramenta: c.name, entrada: c.input, ok: !saida.erro, segundos: saida.segundos });
      resultados.push({ type: 'tool_result', tool_use_id: c.id, content: JSON.stringify(saida), is_error: !!saida.erro });
    }
    mensagens.push({ role: 'user', content: resultados });
  }
  return { resposta: { status: 'erro', resultado: 'passou de 8 voltas' }, uso, custo_usd: custo(uso), passos, segundos: (Date.now() - t0) / 1000 };
}
