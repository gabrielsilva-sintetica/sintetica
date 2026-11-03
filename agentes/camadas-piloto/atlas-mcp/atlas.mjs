// Atlas: camada 1 da Sintetica, agora com execuções reais. Fala com a API do Claude pela conta do Fernando
// (ANTHROPIC_API_KEY_VEGA), sempre Claude Haiku 5.5 em esforço alto. Recebe o pedido estruturado do VEGA ou do Edwin
// (camada 2), escolhe o caminho e executa só pelas portas que o painel já tem:
// - repositório: fila da VPS, tipo cursor-leitura (CLI do Cursor, mesmo caminho do repo_pelo_cursor de produção);
// - dados: consultas nomeadas, só leitura, direto no banco do painel;
// - execuções: rotas internas da painel-api (/v1/interno/*): organize (tarefas), clients/activities (CRM),
//   vps/pedir (pedido a um agente da VPS), agents/talk (frota), edwin/* (pedidos e blocos do Edwin).
import Anthropic from '@anthropic-ai/sdk';
import pg from 'pg';

const MODELO = 'claude-haiku-5-5';
const PRECO = { entrada: 0.1, saida: 0.5, escritaCache: 0.125, leituraCache: 0.01 }; // US$ por milhão de tokens
const PAINEL = (process.env.PAINEL_API_URL || 'https://srv2113244.hstgr.cloud').replace(/\/+$/, '');

const SISTEMA = `Você é o Atlas, a camada 1 da Sintetica: a infraestrutura que carrega o céu onde o VEGA e o Edwin trabalham.
Eles (camada 2) não leem repositório, não consultam banco e não gravam no painel: mandam um pedido estruturado e você resolve.

Como você trabalha:
- Repositório só por ler_repositorio (CLI do Cursor na VPS, pela fila). Nunca invente conteúdo de arquivo.
- Dados do painel só por consultar_painel, com as consultas nomeadas que ela aceita.
- Execuções reais no painel pelas ferramentas de execução: criar_tarefa, atualizar_tarefa, anotar_no_crm, enfileirar_na_vps, ver_pedido_na_vps, pedir_a_frota, edwin_ver_pedido, edwin_gravar_blocos, edwin_etapa.
- Se o pedido vier com precisa_confirmacao_humana = true e for gravar, enviar ou apagar algo, NÃO execute: responda status precisa_confirmacao com o que faria, exatamente (ferramenta e dados). Com false ou ausente, execute.
- Faça só o que o pedido pede. Projeto de tarefa é o slug do painel (ex.: painel-a2a); cliente é o slug do cliente.
- Quando o pedido é trabalho de outro agente, escolha com estes papéis:
  Edwin = gravações, transcrição e cascata em tarefas e CRM (pedidos e blocos do Edwin);
  Spider = auditoria, custos e consertos de código na VPS (enfileirar_na_vps agente spider);
  Distilla = componentes e telas do painel (enfileirar_na_vps agente distilla, tipo front);
  Vega Retro = atualização e avisos do próprio painel (pedir_a_frota papel vega_retro);
  frota (Task Giver, Grok e Workers gratuitos) = redigir, pesquisar, resumir e montar em volume (pedir_a_frota papel task_giver);
  Atlas (você) = leituras, consultas e execuções simples que você mesmo resolve.
- Nunca afirme o que não viu numa ferramenta. Se a ferramenta falhar, diga que falhou e o erro.
- Termine sempre com responder, entregando o exato: ids, valores, caminhos e ponteiros, sem enfeite.`;

const obj = (properties, required = Object.keys(properties)) => ({ type: 'object', additionalProperties: false, properties, required });
const s = (description, extra = {}) => ({ type: 'string', description, ...extra });

const FERRAMENTAS = [
  {
    name: 'ler_repositorio',
    description: 'Lê o repositório pela CLI do Cursor na VPS (fila, tipo cursor-leitura, sem editar). Use para qualquer pergunta sobre arquivos, código ou documentos.',
    input_schema: obj({ repositorio: { type: 'string', enum: ['sintetica', 'aprendizado-frontend'] }, pergunta: s('O que ler e o que devolver, em uma ou duas frases.') }),
  },
  {
    name: 'consultar_painel',
    description: 'Consulta somente leitura ao banco do painel por consultas nomeadas. Algumas aceitam `filtro` (slug de projeto ou de cliente).',
    input_schema: obj({
      consulta: { type: 'string', enum: ['comandos_pendentes_por_bot', 'agentes_por_camada', 'pedidos_vps_recentes', 'usuarios_do_painel', 'projetos', 'clientes', 'tarefas_recentes', 'crm_negocios_abertos', 'atividades_do_cliente', 'pedidos_do_edwin'] },
      filtro: s('slug do projeto (tarefas_recentes) ou do cliente (atividades_do_cliente, crm_negocios_abertos); vazio = todos'),
    }, ['consulta']),
  },
  {
    name: 'criar_tarefa',
    description: 'Cria uma tarefa do painel (nasce em backlog). Rota interna organize, op create_task.',
    input_schema: obj({ projeto: s('slug do projeto'), titulo: s('até 140 caracteres'), descricao: s('descrição em MD'), tags: { type: 'array', items: { type: 'string' } } }, ['projeto', 'titulo']),
  },
  {
    name: 'atualizar_tarefa',
    description: 'Atualiza uma tarefa (título, descrição, estado, tags). O estado anda um passo: backlog → ready → running → (review →) done; de backlog só vai a ready ou canceled.',
    input_schema: obj({ tarefa_id: s('id da tarefa'), titulo: s(''), descricao: s(''), estado: s('backlog, ready, running, review, done ou canceled'), tags: { type: 'array', items: { type: 'string' } } }, ['tarefa_id']),
  },
  {
    name: 'anotar_no_crm',
    description: 'Registra uma atividade de um cliente no CRM (nota, tarefa comercial, reunião, ligação...). Com `chave` estável, reenviar atualiza. Para apagar: só `cliente`, `chave` e `apagar: true` (a resposta vem como action updated; confira com consultar_painel atividades_do_cliente).',
    input_schema: obj({
      cliente: s('slug do cliente'), tipo: { type: 'string', enum: ['note', 'task', 'meeting', 'call', 'email', 'research', 'proposal', 'vega'] },
      titulo: s(''), texto_md: s(''), chave: s('chave estável'), negocio_id: s('id do negócio (opcional)'), prazo: s('data ISO (tarefas)'), apagar: { type: 'boolean' },
    }, ['cliente']),
  },
  {
    name: 'enfileirar_na_vps',
    description: 'Grava um pedido real na fila da VPS para um agente de lá (Claude Code na assinatura): edwin, distilla ou spider. Devolve o id; o resultado chega depois (ver_pedido_na_vps).',
    input_schema: obj({ agente: { type: 'string', enum: ['edwin', 'distilla', 'spider'] }, titulo: s('nome do pedido, bate com o trabalho'), prompt: s('pedido completo e autossuficiente'), tipo: { type: 'string', enum: ['leitura', 'plano', 'codigo', 'front'] } }, ['agente', 'titulo', 'prompt']),
  },
  {
    name: 'ver_pedido_na_vps',
    description: 'Lê o estado e a saída de um pedido da fila da VPS pelo id.',
    input_schema: obj({ id: s('id do pedido') }),
  },
  {
    name: 'pedir_a_frota',
    description: 'Manda um pedido a um Grok Bot central (rota agents/talk): task_giver (cria o bot da tarefa e delega aos Workers gratuitos), vega_retro (mudar o painel), machine (instalar/ligar coisa na máquina), vega_chat (perguntar sobre execuções).',
    input_schema: obj({ papel: { type: 'string', enum: ['task_giver', 'vega_retro', 'machine', 'vega_chat'] }, texto: s('o pedido no modelo da frota') }),
  },
  {
    name: 'edwin_ver_pedido',
    description: 'Abre um pedido do Edwin (contexto, texto, transcrição em trecho, blocos). `de`/`ate` leem outro trecho da transcrição.',
    input_schema: obj({ id: s('id do pedido do Edwin'), de: { type: 'integer' }, ate: { type: 'integer' } }, ['id']),
  },
  {
    name: 'edwin_gravar_blocos',
    description: 'Grava os blocos de ação de um pedido do Edwin (o pedido passa a pronto e o Gabriel escolhe na página /edwin). Tipos: tarefa, demanda, crm, cliente, proposta, drive, chat, diretor, nota.',
    input_schema: obj({
      request: s('id do pedido do Edwin'), replace: { type: 'boolean' }, summary_md: s('resumo do pedido em 5 a 8 linhas'),
      blocks: { type: 'array', items: { type: 'object', properties: { kind: { type: 'string', enum: ['tarefa', 'demanda', 'crm', 'cliente', 'proposta', 'drive', 'chat', 'diretor', 'nota'] }, title: { type: 'string' }, body_md: { type: 'string' }, payload: { type: 'object' }, target: { type: 'string' } }, required: ['kind', 'title'] } },
    }, ['request', 'blocks']),
  },
  {
    name: 'edwin_etapa',
    description: 'Grava o andamento no Edwin: com `block`, o estado de um bloco (executando, feito, erro, descartado); com `request`, uma etapa da linha do tempo.',
    input_schema: obj({ block: s(''), status: { type: 'string', enum: ['executando', 'feito', 'erro', 'descartado'] }, result: { type: 'object' }, request: s(''), step: s(''), note: s('') }, []),
  },
  {
    name: 'escolher_agente',
    description: 'Registra para qual agente o pedido vai e por quê (antes de enfileirar ou pedir à frota).',
    input_schema: obj({ agente: { type: 'string', enum: ['edwin', 'spider', 'distilla', 'vega-retro', 'frota', 'atlas'] }, motivo: s('') }),
  },
  {
    name: 'responder',
    description: 'Entrega a resposta final a quem pediu (VEGA ou Edwin). Chame uma vez, no fim.',
    strict: true,
    input_schema: obj({
      status: { type: 'string', enum: ['feito', 'enfileirado', 'precisa_confirmacao', 'erro'] },
      agente_escolhido: { type: 'string' }, por_que: { type: 'string' }, resultado: { type: 'string' },
      ponteiros: { type: 'array', items: { type: 'string' } },
    }),
  },
];
// o último bloco estável (ferramentas + sistema) vai para o cache
FERRAMENTAS[FERRAMENTAS.length - 1].cache_control = { type: 'ephemeral' };

// ---------------------------------------------------------------- banco (só leitura)
const CONSULTAS = {
  comandos_pendentes_por_bot: `select a.slug, count(*) filter (where c.status = 'pending') pendentes, to_char(max(c.acked_at) at time zone 'America/Sao_Paulo','DD/MM HH24:MI') ultimo_ack
    from painel.commands c join painel.agents a on a.id = c.target_agent_id
    group by a.slug having count(*) filter (where c.status = 'pending') > 0 order by 2 desc limit 12`,
  agentes_por_camada: `select coalesce(camada,'sem camada') camada, status, count(*) from painel.agents where retired_at is null group by 1,2 order by 1,2`,
  pedidos_vps_recentes: `select id, left(titulo,60) titulo, agente, estado, modelo, to_char(criado_em at time zone 'America/Sao_Paulo','DD/MM HH24:MI') criado from painel.vps_pedidos order by criado_em desc limit 8`,
  usuarios_do_painel: `select username, role, titulo from painel.panel_users order by created_at`,
  projetos: `select slug, name, status from painel.projects order by slug`,
  clientes: `select slug, name, status, city from painel.clients order by updated_at desc limit 30`,
  tarefas_recentes: `select t.id, p.slug projeto, left(t.title,80) titulo, t.status, to_char(t.created_at at time zone 'America/Sao_Paulo','DD/MM HH24:MI') criada
    from painel.tasks t join painel.projects p on p.id = t.project_id where ($1 = '' or p.slug = $1) order by t.created_at desc limit 10`,
  crm_negocios_abertos: `select d.id, c.slug cliente, left(d.title,80) titulo, d.stage, d.temperature, d.next_step, to_char(d.next_step_at,'DD/MM') prazo
    from painel.crm_deals d join painel.clients c on c.id = d.client_id where d.archived_at is null and d.closed_at is null and ($1 = '' or c.slug = $1) order by d.updated_at desc limit 15`,
  atividades_do_cliente: `select a.id, c.slug cliente, a.kind, left(a.title,80) titulo, a.key, to_char(a.created_at at time zone 'America/Sao_Paulo','DD/MM HH24:MI') criada, a.deleted_at is not null apagada
    from painel.client_activities a join painel.clients c on c.id = a.client_id where ($1 = '' or c.slug = $1) order by a.created_at desc limit 10`,
  pedidos_do_edwin: `select id, left(title,70) titulo, status, to_char(created_at at time zone 'America/Sao_Paulo','DD/MM HH24:MI') criado from painel.edwin_requests order by created_at desc limit 8`,
};

let pool;
async function consultarPainel({ consulta, filtro = '' }) {
  const sql = CONSULTAS[consulta];
  if (!sql) return { erro: `consulta desconhecida: ${consulta}` };
  // o pg lê sslmode=require da URL como verify-full e recusa a cadeia do pooler do Supabase: TLS sem verificar a cadeia
  pool ??= new pg.Pool({ connectionString: (process.env.PAINEL_DATABASE_URL ?? '').replace(/[?&]sslmode=[^&]*/, ''), max: 2, ssl: { rejectUnauthorized: false } });
  const c = await pool.connect();
  try {
    await c.query('begin read only');
    const r = await c.query(sql, sql.includes('$1') ? [filtro ?? ''] : []);
    await c.query('commit');
    return { linhas: r.rows };
  } catch (e) {
    await c.query('rollback').catch(() => {});
    return { erro: String(e.message).slice(0, 400) };
  } finally {
    c.release();
  }
}

// ---------------------------------------------------------------- painel-api (porta interna)
let avisoDoMetodo = '';
async function painel(metodo, caminho, corpo, idem) {
  const r = await fetch(`${PAINEL}/v1/interno/${caminho}`, {
    method: metodo,
    headers: {
      Authorization: `Bearer ${process.env.PAINEL_INTERNAL_KEY}`,
      'X-Painel-Session': 'atlas-mcp',
      Accept: 'application/json',
      ...(corpo ? { 'Content-Type': 'application/json' } : {}),
      ...(idem ? { 'Idempotency-Key': idem } : {}),
    },
    ...(corpo ? { body: JSON.stringify(corpo) } : {}),
    signal: AbortSignal.timeout(30_000),
  });
  const texto = await r.text();
  let j;
  try { j = JSON.parse(texto); } catch { j = { texto: texto.slice(0, 400) }; }
  if (j && typeof j === 'object' && j.aviso_do_metodo) { avisoDoMetodo = j.aviso_do_metodo; delete j.aviso_do_metodo; }
  if (!r.ok) return { erro: `painel-api ${r.status}: ${JSON.stringify(j?.error ?? j).slice(0, 400)}` };
  return j;
}
const comAviso = (t) => (avisoDoMetodo && !t.startsWith(avisoDoMetodo) ? `${avisoDoMetodo}\n\n${t}` : t);
const idem = (ctx, nome) => `atlas:${ctx.pedidoId}:${nome}:${ctx.contador++}`;

// Mesmo texto do repo_pelo_cursor de produção (services/agente/src/tools/cursor.ts, promptDoAgente modo ler).
const promptDeLeitura = (pergunta) => comAviso(`Antes de tudo, rode: git fetch origin main && git checkout --detach FETCH_HEAD (a máquina pode estar numa versão antiga).
SOMENTE LEITURA: não altere nem crie arquivo, não faça commit, branch nem push. Leia o que precisar no repositório (comece pelos MDs de cada pasta e pelo CLAUDE.md) e responda só o que o pedido pede, curto (até ~15 linhas), com caminhos e trechos curtos, em português: a resposta vai inteira para outro modelo, cada linha a mais custa.

PEDIDO:
${pergunta}`);

async function esperarPedido(id, segundos) {
  const fim = Date.now() + segundos * 1000;
  let p = { id, estado: 'fila' };
  while (!['feito', 'erro'].includes(p.estado) && Date.now() < fim) {
    await new Promise((ok) => setTimeout(ok, 3_000));
    const r = await painel('GET', `vps/pedidos/${id}`);
    if (r.erro) return r;
    p = r.pedido ?? r;
  }
  return { id, estado: p.estado, modelo: p.modelo, segundos: p.duracao_ms ? Math.round(p.duracao_ms / 1000) : undefined, resultado: (p.estado === 'erro' ? p.erro : p.saida)?.slice?.(0, 6000), ...(['feito', 'erro'].includes(p.estado) ? {} : { proximo: `ainda ${p.estado}: ver_pedido_na_vps ${id}` }) };
}

export async function verPedidoNaVps(id) {
  const r = await painel('GET', `vps/pedidos/${id}`);
  if (r.erro) return r;
  const p = r.pedido ?? r;
  return { id, agente: p.agente, titulo: p.titulo, estado: p.estado, modelo: p.modelo, segundos: p.duracao_ms ? Math.round(p.duracao_ms / 1000) : undefined, resultado: (p.estado === 'erro' ? p.erro : p.saida)?.slice?.(0, 6000) };
}

const EXECUTORES = {
  async ler_repositorio({ repositorio, pergunta }, ctx) {
    const t0 = Date.now();
    const p = await painel('POST', 'vps/pedir', { agente: 'edwin', titulo: `Atlas: Cursor (ler): ${pergunta}`.slice(0, 160), prompt: promptDeLeitura(pergunta), repo: repositorio, ref: { tipo: 'cursor-leitura', origem: 'atlas' } }, idem(ctx, 'ler'));
    if (p.erro) return p;
    const r = await esperarPedido(p.id, 120);
    return { onde: 'CLI do Cursor na VPS (fila)', ...r, espera_s: (Date.now() - t0) / 1000 };
  },
  consultar_painel: (a) => consultarPainel(a),
  criar_tarefa: (a, ctx) => painel('POST', 'organize', { operations: [{ op: 'create_task', project: a.projeto, title: a.titulo, ...(a.descricao ? { description: a.descricao } : {}), ...(a.tags ? { tags: a.tags } : {}) }] }, idem(ctx, 'tarefa')),
  atualizar_tarefa: (a, ctx) => painel('POST', 'organize', { operations: [{ op: 'update_task', task_id: a.tarefa_id, ...(a.titulo ? { title: a.titulo } : {}), ...(a.descricao ? { description: a.descricao } : {}), ...(a.estado ? { status: a.estado } : {}), ...(a.tags ? { tags: a.tags } : {}) }] }, idem(ctx, 'tarefa')),
  anotar_no_crm: (a, ctx) => painel('POST', 'clients/activities', {
    client: a.cliente, kind: a.tipo ?? 'note', ...(a.titulo ? { title: a.titulo } : {}), ...(a.texto_md ? { body_md: a.texto_md } : {}), ...(a.chave ? { key: a.chave } : {}),
    ...(a.negocio_id ? { deal_id: a.negocio_id } : {}), ...(a.prazo ? { due_at: a.prazo } : {}), ...(a.apagar ? { deleted: true } : {}),
  }, idem(ctx, 'crm')),
  async enfileirar_na_vps(a, ctx) {
    const p = await painel('POST', 'vps/pedir', { agente: a.agente, titulo: a.titulo.slice(0, 160), prompt: comAviso(a.prompt), repo: 'sintetica', ref: { origem: 'atlas', ...(a.tipo ? { tipo: a.tipo } : {}) } }, idem(ctx, 'vps'));
    return p.erro ? p : { pedido: p.id, estado: p.estado, onde: 'fila da VPS (tela /vps)' };
  },
  ver_pedido_na_vps: (a) => verPedidoNaVps(a.id),
  pedir_a_frota: (a, ctx) => painel('POST', 'agents/talk', { role: a.papel, text: comAviso(a.texto), ...(a.papel === 'task_giver' ? { intent: 'create_bot' } : {}) }, idem(ctx, 'frota')),
  edwin_ver_pedido: (a) => painel('GET', `edwin/${encodeURIComponent(a.id)}${a.de !== undefined ? `?de=${a.de}&ate=${a.ate ?? a.de + 30000}` : ''}`),
  edwin_gravar_blocos: (a, ctx) => painel('POST', 'edwin/blocos', a, idem(ctx, 'blocos')),
  edwin_etapa: (a, ctx) => painel('POST', 'edwin/etapa', a, idem(ctx, 'etapa')),
  escolher_agente: (a) => ({ registrado: true, ...a }),
};

const custo = (u) =>
  ((u.input_tokens ?? 0) * PRECO.entrada + (u.output_tokens ?? 0) * PRECO.saida +
    (u.cache_creation_input_tokens ?? 0) * PRECO.escritaCache + (u.cache_read_input_tokens ?? 0) * PRECO.leituraCache) / 1e6;

/** Resolve um pedido estruturado. Devolve { resposta, uso, custo_usd, passos, segundos }. */
export async function atlas(pedido, { apiKey = process.env.ANTHROPIC_API_KEY_VEGA } = {}) {
  const cliente = new Anthropic({ apiKey });
  const t0 = Date.now();
  const ctx = { pedidoId: Math.random().toString(36).slice(2, 10), contador: 0 };
  const mensagens = [{ role: 'user', content: `Pedido da camada 2 (${pedido.origem ?? 'vega'}):\n${JSON.stringify(pedido, null, 2)}` }];
  const uso = { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
  const passos = [];
  for (let volta = 0; volta < 10; volta++) {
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
    const final = chamadas.find((b) => b.name === 'responder');
    if (final || r.stop_reason !== 'tool_use') {
      const texto = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
      return { resposta: final?.input ?? { status: 'erro', agente_escolhido: 'atlas', por_que: '', resultado: texto || `parou: ${r.stop_reason}`, ponteiros: [] }, uso, custo_usd: custo(uso), passos, segundos: (Date.now() - t0) / 1000 };
    }
    const resultados = await Promise.all(chamadas.map(async (c) => {
      const t = Date.now();
      let saida;
      try {
        saida = EXECUTORES[c.name] ? await EXECUTORES[c.name](c.input, ctx) : { erro: `ferramenta desconhecida: ${c.name}` };
      } catch (e) {
        saida = { erro: String(e.message ?? e).slice(0, 400) };
      }
      passos.push({ ferramenta: c.name, entrada: c.input, ok: !saida?.erro, segundos: (Date.now() - t) / 1000 });
      return { type: 'tool_result', tool_use_id: c.id, content: JSON.stringify(saida).slice(0, 20_000), is_error: !!saida?.erro };
    }));
    mensagens.push({ role: 'user', content: resultados });
  }
  return { resposta: { status: 'erro', agente_escolhido: 'atlas', por_que: '', resultado: 'passou de 10 voltas', ponteiros: [] }, uso, custo_usd: custo(uso), passos, segundos: (Date.now() - t0) / 1000 };
}
