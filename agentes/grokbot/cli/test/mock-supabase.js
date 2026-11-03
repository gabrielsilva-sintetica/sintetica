import http from 'node:http';

// Assinaturas das funções do schema painel, como o PostgREST as enxerga.
//  - P_JSONB: um único parâmetro nomeado `p jsonb`. O corpo TEM de ser {"p": <json>}.
//  - NOMEADAS: parâmetros nomeados soltos no corpo (obrigatórios, opcionais).
// O PostgREST responde 404 PGRST202 quando o corpo não bate com a assinatura, e `Prefer: params=single-object`
// não encontra função com parâmetro nomeado. O mock recusa os dois do mesmo jeito (erro de contrato 01b, provado).
export const P_JSONB = new Set([
  'register_agent', 'ingest_event', 'ingest_events', 'ingest_continuity',
  'upsert_project', 'upsert_demand', 'upsert_task', 'list_projects', 'list_demands', 'list_tasks',
  'upsert_collection', 'list_collections', 'put_records', 'query_records', 'delete_record',
  'upsert_colab_job', 'list_colab_jobs', 'registro_tarefa_gravar', 'registro_tarefa_worker_link', 'registro_tarefa_estado', 'registro_tarefas_listar', 'radio_pendentes', 'radio_gravar', 'list_manual_de_bordo', 'acesso_gravar', 'acesso_ler', 'acesso_listar', 'manual_gravar',
  'edwin_get', 'edwin_list', 'edwin_step', 'edwin_deliver',
  'despachar_sugestao', 'lotacao', 'spider_casos', 'spider_ciclo', 'ritual_lista', 'orientacao_gravar', 'orientacao_listar', 'orientacoes_md', 'orientacao_candidatas',
  'central_amostrar', 'central_resumo', 'central_pulso',
  'get_crm_proposal_version', 'step_crm_proposal_version', 'deliver_crm_proposal_content'
]);
const NOMEADAS = {
  pull_commands: { obrigatorios: ['p_agent'], opcionais: ['p_after_seq', 'p_limit'] },
  ack_command: { obrigatorios: ['p_id', 'p_status'], opcionais: ['p_result', 'p_error'] },
  get_packet: { obrigatorios: ['p_code'], opcionais: [] },
  claim_packet: { obrigatorios: ['p_code', 'p_agent'], opcionais: [] },
  complete_packet: { obrigatorios: ['p_code', 'p_agent', 'p_evidence'], opcionais: [] },
  fail_packet: { obrigatorios: ['p_code', 'p_agent', 'p_evidence'], opcionais: [] },
  list_accounts: { obrigatorios: [], opcionais: [] },
  set_account_state: { obrigatorios: ['p_label', 'p_state'], opcionais: ['p_resets_at'] }
};
// funções declaradas como `p jsonb default '{}'`: aceitam corpo vazio {}
const P_COM_PADRAO = new Set(['list_projects', 'list_demands', 'list_tasks', 'list_collections', 'list_colab_jobs']);

function pgrst202(func, motivo) {
  const err = new Error(`Could not find the function painel.${func} (${motivo}) in the schema cache`);
  err.status = 404;
  err.code = 'PGRST202';
  return err;
}

/** Confere cabeçalhos e forma do corpo contra a assinatura da função. Lança como o PostgREST. */
export function checarChamada(func, body, headers) {
  if (!(func in NOMEADAS) && !P_JSONB.has(func)) return; // função desconhecida: cai no default do mock
  if (String(headers['prefer'] || '').includes('params=single-object')) {
    throw pgrst202(func, 'Prefer: params=single-object não acha função com parâmetro nomeado');
  }
  if (headers['content-profile'] !== 'painel') {
    throw pgrst202(func, 'falta o cabeçalho Content-Profile: painel');
  }
  const chaves = body && typeof body === 'object' && !Array.isArray(body) ? Object.keys(body) : null;
  if (P_JSONB.has(func)) {
    const vazioOk = P_COM_PADRAO.has(func) && chaves && chaves.length === 0;
    if (!vazioOk && !(chaves && chaves.length === 1 && chaves[0] === 'p')) {
      throw pgrst202(func, 'o corpo precisa ser {"p": <json>}; recebido ' + (chaves ? `objeto com ${chaves.join(', ') || 'nenhuma chave'}` : 'array ou valor solto'));
    }
    return;
  }
  const { obrigatorios, opcionais } = NOMEADAS[func];
  const ok = chaves && obrigatorios.every(k => chaves.includes(k)) && chaves.every(k => obrigatorios.includes(k) || opcionais.includes(k));
  if (!ok) throw pgrst202(func, 'parâmetros nomeados não conferem');
}

export class MockSupabaseServer {
  constructor(port = 9876) {
    this.port = port;
    this.server = null;
    this.events = [];
    this.continuityDocs = [];
    this.commands = [];
    this.packets = new Map();
    this.accounts = [
      { label: 'claude-max-1', provider: 'anthropic', tier: 'max_5x', state: 'active', limit_resets_at: null, failover_order: 1 },
      { label: 'claude-max-2', provider: 'anthropic', tier: 'max_5x', state: 'active', limit_resets_at: null, failover_order: 2 },
      { label: 'claude-max-4', provider: 'anthropic', tier: 'max_5x', state: 'active', limit_resets_at: null, failover_order: 4 }
    ];
    this.seenIdempotencyKeys = new Set();
    this.calls = []; // {func, body, headers} de cada RPC aceita (corpo cru, como chegou)
    this.projects = new Map();
    this.demands = new Map();
    this.tasks = new Map();
    this.collections = new Map();
    this.records = new Map(); // "colecao::chave" -> registro
    this.registros = []; // painel.registro_tarefas em memória (contrato docs/integracoes/registro-de-tarefas-e-troca-de-contas.md)
    this.colabJobs = []; // jobs do Colab que o Grok reportou
    this.buckets = new Map(); // nome -> { public, objects: Map(caminho -> {body, type}) }
    this.storageCalls = []; // {method, path, headers}
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        const url = new URL(req.url, `http://localhost:${this.port}`);
        const chunks = [];
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => {
          const raw = Buffer.concat(chunks);
          if (url.pathname.startsWith('/storage/v1/')) {
            this._handleStorage(req, url, raw, res);
            return;
          }
          const rpcMatch = url.pathname.match(/^\/rest\/v1\/rpc\/([a-zA-Z0-9_]+)$/);
          if (!rpcMatch) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Rota não encontrada no mock' }));
            return;
          }

          const functionName = rpcMatch[1];
          const bodyRaw = raw.toString('utf-8');
          let body = {};
          if (bodyRaw) {
            try {
              body = JSON.parse(bodyRaw);
            } catch {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ message: 'JSON inválido' }));
              return;
            }
          }

          try {
            const result = this._handleRpc(functionName, body, req.headers);
            res.writeHead(200, {
              'Content-Type': 'application/json',
              'Content-Profile': 'painel'
            });
            res.end(JSON.stringify(result));
          } catch (err) {
            const status = err.status || 400;
            res.writeHead(status, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: err.message, code: err.code, details: null, hint: null }));
          }
        });
      });

      this.server.listen(this.port, () => resolve(`http://localhost:${this.port}`));
      this.server.on('error', reject);
    });
  }

  stop() {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          this.server = null;
          resolve();
        });
        this.server.closeAllConnections?.();
      } else {
        resolve();
      }
    });
  }

  _handleRpc(func, rawBody, headers) {
    checarChamada(func, rawBody, headers);
    this.calls.push({ func, body: rawBody, headers });
    const body = P_JSONB.has(func) && rawBody && Object.prototype.hasOwnProperty.call(rawBody, 'p') ? rawBody.p : rawBody;
    switch (func) {
      case 'register_agent': {
        if (!body.slug) {
          const err = new Error('campos_obrigatorios_ausentes');
          err.status = 400;
          throw err;
        }
        return { agent_id: '550e8400-e29b-41d4-a716-446655440000' };
      }

      case 'ingest_event': {
        if (body.schema !== 'a2a.event.v1') {
          const err = new Error('schema_invalido');
          err.status = 400;
          throw err;
        }
        if (this.seenIdempotencyKeys.has(body.idempotency_key)) {
          return { status: 'duplicated', event_id: 'existing-event-uuid' };
        }
        this.seenIdempotencyKeys.add(body.idempotency_key);
        this.events.push(body);
        return { status: 'accepted', event_id: `evt-${this.events.length}` };
      }

      case 'ingest_events': {
        if (!Array.isArray(body)) {
          const err = new Error('esperado_array');
          err.status = 400;
          throw err;
        }
        let acc = 0;
        let dup = 0;
        const rej = [];
        body.forEach((item, idx) => {
          if (item.schema !== 'a2a.event.v1') {
            rej.push({ index: idx, reason: 'schema_invalido' });
            return;
          }
          if (this.seenIdempotencyKeys.has(item.idempotency_key)) {
            dup++;
          } else {
            this.seenIdempotencyKeys.add(item.idempotency_key);
            this.events.push(item);
            acc++;
          }
        });
        return { accepted: acc, duplicated: dup, rejected: rej };
      }

      case 'ingest_continuity': {
        if (body.schema !== 'a2a.continuity.v1') {
          const err = new Error('schema_invalido');
          err.status = 400;
          throw err;
        }
        this.continuityDocs.push(body);
        return { status: 'accepted', id: `cont-${this.continuityDocs.length}` };
      }

      case 'pull_commands': {
        const afterSeq = Number(body.p_after_seq || 0);
        const limit = Number(body.p_limit || 20);
        const filtered = this.commands
          .filter(c => c.seq > afterSeq && (!body.p_agent || c.target?.agent === body.p_agent))
          .slice(0, limit);
        return filtered;
      }

      case 'ack_command': {
        const cmd = this.commands.find(c => c.id === body.p_id);
        if (cmd) {
          cmd.status = body.p_status;
        }
        return { status: body.p_status };
      }

      case 'get_packet': {
        const pkt = this.packets.get(body.p_code);
        if (!pkt) {
          const err = new Error('packet_nao_encontrado');
          err.status = 404;
          throw err;
        }
        return { code: body.p_code, status: pkt.status, packet: pkt.body };
      }

      case 'claim_packet': {
        return { status: 'claimed', code: body.p_code };
      }

      case 'complete_packet': {
        // sem regra de aceite: evidência é opcional (o banco grava {} quando não vem)
        return { status: 'completed', code: body.p_code, evidence: body.p_evidence ?? {} };
      }

      case 'fail_packet': {
        return { status: 'failed', code: body.p_code };
      }

      case 'list_accounts': {
        return this.accounts;
      }

      case 'set_account_state': {
        const acc = this.accounts.find(a => a.label === body.p_label);
        if (acc) {
          acc.state = body.p_state;
          acc.limit_resets_at = body.p_resets_at || null;
        }
        return { label: body.p_label, state: body.p_state };
      }

      case 'upsert_project':
      case 'upsert_demand':
      case 'upsert_task':
      case 'list_projects':
      case 'list_demands':
      case 'list_tasks':
      case 'upsert_collection':
      case 'list_collections':
      case 'put_records':
      case 'query_records':
      case 'delete_record':
        return this._handleDados(func, body);

      case 'upsert_colab_job':
      case 'list_colab_jobs':
        return this._handleColab(func, body);

      case 'registro_tarefa_gravar': {
        const p = body;
        let r = p.id ? this.registros.find(x => x.id === p.id) : undefined;
        const novo = !r;
        if (novo) { r = { id: p.id ?? `reg-${this.registros.length + 1}`, estado: 'em_andamento', worker_links: [] }; this.registros.push(r); }
        Object.assign(r, p);
        return { ...r, criado: novo };
      }
      case 'registro_tarefa_worker_link': {
        const r = this.registros.find(x => x.id === body.id);
        if (!r) throw this._erro('registro_nao_encontrado: ' + body.id, 404);
        const item = { worker: body.worker, url: body.url, titulo: body.titulo, conta_label: body.conta_label, maquina: body.maquina };
        Object.keys(item).forEach(k => item[k] === undefined && delete item[k]);
        r.worker_links = [...r.worker_links.filter(x => x.url !== body.url), item];
        return r;
      }
      case 'registro_tarefa_estado': {
        const r = this.registros.find(x => x.id === body.id);
        if (!r) throw this._erro('registro_nao_encontrado: ' + body.id, 404);
        r.estado = body.estado; if (body.ultimo_ponto) r.ultimo_ponto = body.ultimo_ponto;
        return r;
      }
      case 'registro_tarefas_listar':
        return this.registros.filter(r => !body.projeto || r.projeto === body.projeto);

      case 'central_amostrar':
        return { amostras: 20, fila: 0, custo_hoje_usd: 0, cache_pct_hoje: 0 };
      case 'central_resumo':
        return { gerado_em: 'agora', janela_dias: body.dias, camadas: [{ camada: 'diretor', total: 2, online: 1, trabalhando: 1 }], diretores: [], fila: { na_fila: 1 }, vega: { hoje: { custo_usd: 1 } }, rotinas: [], contas: [], pulsos: [] };
      case 'central_pulso':
        return { slug: body.slug, resumo: body.resumo ?? null, execucoes: 1 };
      case 'edwin_get':
        return { id: body.id, status: 'no_diretor', audio_parts: [] };
      case 'edwin_list':
        return { items: [] };
      case 'edwin_step':
      case 'edwin_deliver':
        return { id: body.id, status: func === 'edwin_deliver' ? 'transcrito' : 'no_diretor' };
      case 'get_crm_proposal_version':
        return { current: { id: body.id, status: 'generating' }, client: {}, deal: {}, versions: [] };
      case 'step_crm_proposal_version':
      case 'deliver_crm_proposal_content':
        return { id: body.id, status: func === 'deliver_crm_proposal_content' ? 'drafted' : 'generating' };
      case 'upsert_client':
      case 'upsert_client_activity':
      case 'upsert_crm_deal':
        return { id: `id-${func}`, slug: body.slug ?? body.client ?? null, action: 'created' };
      case 'register_grok_bot':
        return { agent_id: 'id-bot', slug: body.slug, role: body.role ?? 'task_bot', thread_id: body.origin_thread_id ?? null };
      case 'upsert_hosted_agent':
        return { agent_id: 'id-agente', slug: body.slug ?? `${body.bot}--${body.kind}--x`, bot: body.bot };
      case 'post_agent_message':
        return { id: 'id-msg', seq: 1, thread_id: body.thread_id ?? null };
      case 'talk_to_agent':
        return { command_id: 'id-cmd', bot: 'grok-task-giver', focus: body.agent ?? body.role };
      case 'post_system_notice':
        return { id: 'id-aviso', kind: body.kind, bots_avisados: 0 };
      case 'metricas_de_velocidade':
        return { window_days: body.dias, tasks: { delivered: 0, lead_time_p50_min: null }, per_project: [] };
      case 'manual_gravar':
        return { slug: body.slug, status: body.status ?? 'candidato' };
      case 'acesso_gravar':
        return { rotulo: body.rotulo, senha_guardada: Boolean(body.senha), no_vault: true };
      case 'acesso_ler':
      case 'acesso_listar':
        return { itens: [{ rotulo: 'google-sintetica', senha: 'SENHA-SECRETA', url: 'https://x' }] };
      case 'despachar_sugestao':
        return { tipos: [body.tipo], ranking: [], frentes: [] };
      case 'lotacao':
      case 'spider_casos':
      case 'ritual_lista':
        return [];
      case 'orientacao_gravar':
        return { slug: body.slug, acao: 'criada' };
      case 'orientacao_listar':
      case 'orientacao_candidatas':
        return [];
      case 'orientacoes_md':
        return '# Orientações do Gabriel (documento vivo)';
      case 'spider_ciclo':
        return { consertos: [], casos_para_ia: [] };
      case 'list_manual_de_bordo':
        return { camadas: [], itens: [] };
      case 'radio_pendentes':
        return { janela_min: body.minutos ?? 5, corpos: [], rotas: [] };
      case 'radio_gravar':
        return { id: 'id-radio', de: body.de, falas: body.falas.length };
      case 'upsert_worker':
        return { agent_id: 'id-worker', slug: `${body.commander}--${body.kind}--x`, commander: body.commander };
      case 'record_timing':
        return { target: body.task ? 'task' : body.packet ? 'packet' : 'run', id: 'id-alvo' };
      case 'list_fleet':
      case 'list_agent_messages':
      case 'list_system_notices':
        return { items: [] };
      case 'list_clients':
      case 'list_crm':
      case 'get_client':
        return func === 'list_crm' ? { deals: [] } : func === 'get_client' ? { slug: body.slug } : { items: [] };

      default: {
        const err = new Error(`Função RPC '${func}' não suportada no mock`);
        err.status = 404;
        throw err;
      }
    }
  }

  /** Versão mínima em memória de painel.upsert_colab_job / list_colab_jobs (a regra de verdade está no SQL, testada no PostgreSQL). */
  _handleColab(func, p) {
    const ESTADOS = ['queued', 'running', 'succeeded', 'failed', 'canceled'];
    if (func === 'list_colab_jobs') {
      const estados = p.state === undefined ? null : [].concat(p.state);
      const items = this.colabJobs.filter(j => (!estados || estados.includes(j.state)) && (!p.session_name || j.session_name === p.session_name) && (!p.project || j.project === p.project));
      return { items: [...items].reverse(), next_cursor: null };
    }
    if (p.state !== undefined && !ESTADOS.includes(p.state)) throw this._erro('estado_invalido: state aceita queued, running, succeeded, failed ou canceled');
    let job = p.id ? this.colabJobs.find(j => j.id === p.id) : undefined;
    if (p.id && !job) throw this._erro('job_nao_encontrado: não há job do Colab com esse id', 404);
    if (!job) {
      if (!p.session_name) throw this._erro('session_name_obrigatorio: informe "session_name" (ou o "id" do job)');
      job = this.colabJobs.find(j => j.session_name === p.session_name && (p.started_at ? j.started_at === p.started_at : ['queued', 'running'].includes(j.state)));
    }
    const novo = !job;
    if (novo) { job = { id: `colab-${this.colabJobs.length + 1}`, state: 'queued' }; this.colabJobs.push(job); }
    Object.assign(job, p);
    return { id: job.id, session_name: job.session_name, state: job.state, action: novo ? 'created' : 'updated' };
  }

  _erro(mensagem, status = 400) {
    const err = new Error(mensagem);
    err.status = status;
    return err;
  }

  /** Versão mínima em memória das funções de uso rápido (a regra de verdade está no SQL e é testada no PostgreSQL). */
  _handleDados(func, p) {
    let contador = 0;
    const novoId = () => `id-${this.projects.size + this.demands.size + this.tasks.size + this.collections.size + this.records.size + 1 + contador++}`;
    const upsert = (mapa, chave, campos) => {
      const antigo = mapa.get(chave);
      const item = { ...(antigo || { id: novoId() }), ...campos };
      mapa.set(chave, item);
      return { id: item.id, action: antigo ? 'updated' : 'created' };
    };
    const slugDoTitulo = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    switch (func) {
      case 'upsert_project': {
        if (!p.slug) throw this._erro('slug_invalido: informe o slug');
        return { ...upsert(this.projects, p.slug, p), slug: p.slug };
      }
      case 'upsert_demand': {
        if (!p.project || !this.projects.has(p.project)) throw this._erro('projeto_nao_encontrado: o projeto não existe', 404);
        const slug = p.slug || slugDoTitulo(p.title);
        return { ...upsert(this.demands, `${p.project}::${slug}`, { ...p, slug }), slug };
      }
      case 'upsert_task': {
        if (!p.project || !this.projects.has(p.project)) throw this._erro('projeto_nao_encontrado: o projeto não existe', 404);
        const slug = p.slug || slugDoTitulo(p.title);
        return { ...upsert(this.tasks, `${p.project}::${slug}`, { ...p, slug }), slug };
      }
      case 'list_projects':
        return { items: [...this.projects.values()].filter(x => !p.status || x.status === p.status), next_cursor: null };
      case 'list_demands':
        return { items: [...this.demands.values()].filter(x => (!p.project || x.project === p.project) && (!p.status || x.status === p.status)), next_cursor: null };
      case 'list_tasks': {
        if (p.limit !== undefined && (p.limit < 1 || p.limit > 200)) throw this._erro('limite_invalido: use de 1 a 200');
        const items = [...this.tasks.values()].filter(x =>
          (!p.project || x.project === p.project) && (!p.status || x.status === p.status) &&
          (!p.assignee || x.assignee === p.assignee) && (!p.tag || (x.tags || []).includes(p.tag)));
        return { items, next_cursor: null };
      }
      case 'upsert_collection': {
        if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(p.slug || '')) throw this._erro('slug_invalido: use kebab-case');
        return { ...upsert(this.collections, p.slug, p), slug: p.slug };
      }
      case 'list_collections':
        return { items: [...this.collections.values()], next_cursor: null };
      case 'put_records': {
        if (!this.collections.has(p.collection) && p.auto_create === true) {
          this.collections.set(p.collection, { id: novoId(), slug: p.collection, title: p.collection });
        }
        if (!this.collections.has(p.collection)) throw this._erro('colecao_nao_encontrada: a coleção não existe', 404);
        if (!Array.isArray(p.records)) throw this._erro('esperado_array: records precisa ser um array');
        if (p.records.length > 200) throw this._erro('lote_grande_demais: máximo 200 registros por chamada');
        let created = 0;
        let updated = 0;
        for (const r of p.records) {
          const chave = r.key ? `${p.collection}::${r.key}` : `${p.collection}::#${this.records.size}`;
          const antigo = this.records.get(chave);
          this.records.set(chave, { id: antigo?.id || novoId(), collection: p.collection, key: r.key || null, data: r.data, tags: r.tags || [], deleted: false });
          if (antigo) updated++; else created++;
        }
        return { accepted: created + updated, created, updated, rejected: [] };
      }
      case 'query_records': {
        if (!this.collections.has(p.collection)) throw this._erro('colecao_nao_encontrada: a coleção não existe', 404);
        const items = [...this.records.values()].filter(r =>
          r.collection === p.collection && !r.deleted && (!p.key || r.key === p.key) &&
          (!p.tags || p.tags.every(t => r.tags.includes(t))));
        return { collection: p.collection, items, next_cursor: null };
      }
      case 'delete_record': {
        const r = this.records.get(`${p.collection}::${p.key}`);
        if (!r) throw this._erro('registro_nao_encontrado: não há registro com essa chave', 404);
        const action = r.deleted ? 'already_deleted' : 'deleted';
        r.deleted = true;
        return { id: r.id, key: r.key, action };
      }
      default:
        throw this._erro(`Função '${func}' não suportada`, 404);
    }
  }

  /** Storage do Supabase (só o que o CLI usa): buckets e objetos. */
  _handleStorage(req, url, raw, res) {
    const json = (status, obj) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(obj));
    };
    this.storageCalls.push({ method: req.method, path: url.pathname, headers: req.headers });
    if (!req.headers['authorization'] || !req.headers['apikey']) {
      json(401, { statusCode: '401', error: 'Unauthorized', message: 'Sem chave' });
      return;
    }
    const p = decodeURIComponent(url.pathname).replace(/^\/storage\/v1/, '');
    let m;
    if (p === '/bucket' && req.method === 'POST') {
      const b = JSON.parse(raw.toString('utf-8') || '{}');
      if (!b.name) { json(400, { statusCode: '400', error: 'Bad Request', message: 'name é obrigatório' }); return; }
      if (this.buckets.has(b.name)) { json(409, { statusCode: '409', error: 'Duplicate', message: 'The resource already exists' }); return; }
      this.buckets.set(b.name, { public: Boolean(b.public), file_size_limit: b.file_size_limit ?? null, allowed_mime_types: b.allowed_mime_types ?? null, objects: new Map() });
      json(200, { name: b.name });
    } else if (p === '/bucket' && req.method === 'GET') {
      json(200, [...this.buckets.entries()].map(([name, v]) => ({ id: name, name, public: v.public, file_size_limit: v.file_size_limit, allowed_mime_types: v.allowed_mime_types })));
    } else if ((m = p.match(/^\/object\/list\/([^/]+)$/)) && req.method === 'POST') {
      const bucket = this.buckets.get(m[1]);
      if (!bucket) { json(404, { statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' }); return; }
      const b = JSON.parse(raw.toString('utf-8') || '{}');
      const prefixo = b.prefix || '';
      json(200, [...bucket.objects.keys()].filter(k => k.startsWith(prefixo)).map(name => ({ name, metadata: { size: bucket.objects.get(name).body.length } })));
    } else if ((m = p.match(/^\/object\/authenticated\/([^/]+)\/(.+)$/)) && req.method === 'GET') {
      const obj = this.buckets.get(m[1])?.objects.get(m[2]);
      if (!obj) { json(404, { statusCode: '404', error: 'not_found', message: 'Object not found' }); return; }
      res.writeHead(200, { 'Content-Type': obj.type });
      res.end(obj.body);
    } else if ((m = p.match(/^\/object\/([^/]+)\/(.+)$/)) && req.method === 'POST') {
      const bucket = this.buckets.get(m[1]);
      if (!bucket) { json(404, { statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' }); return; }
      if (bucket.objects.has(m[2]) && req.headers['x-upsert'] !== 'true') { json(409, { statusCode: '409', error: 'Duplicate', message: 'The resource already exists' }); return; }
      bucket.objects.set(m[2], { body: raw, type: req.headers['content-type'] || 'application/octet-stream' });
      json(200, { Id: `id-${bucket.objects.size}`, Key: `${m[1]}/${m[2]}` });
    } else {
      json(404, { statusCode: '404', error: 'not_found', message: 'Rota de Storage não suportada no mock' });
    }
  }
}
