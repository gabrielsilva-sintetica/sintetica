// Respostas que indicam serviço fora do ar (a escrita vai para a fila local e é reenviada). Um 500 comum é erro de regra
// (o PostgREST devolve HTTP 500 para códigos SQL que ele não mapeia, como o P0002 do 01b) e NÃO deve entrar na fila.
const STATUS_FORA_DO_AR = new Set([408, 429, 502, 503, 504]);

export class A2AClient {
  constructor(config = {}) {
    this.supabaseUrl = config.supabaseUrl ? config.supabaseUrl.replace(/\/+$/, '') : '';
    this.supabaseKey = config.supabaseKey || '';
    this.apiUrl = config.apiUrl ? config.apiUrl.replace(/\/+$/, '') : '';
    this.agentToken = config.agentToken || '';
    this.agentSlug = config.agentSlug || 'grok-bot-1';
  }

  get isConfigured() {
    return Boolean((this.supabaseUrl && this.supabaseKey) || (this.apiUrl && this.agentToken));
  }

  get mode() {
    if (this.supabaseUrl && this.supabaseKey) return 'supabase';
    if (this.apiUrl && this.agentToken) return 'api';
    return 'none';
  }

  /**
   * Chama uma função do schema painel por RPC (PostgREST).
   * Corpo = objeto com os parâmetros nomeados da função (ex.: {"p_agent": "x"}).
   * Nunca usa o cabeçalho Prefer: params=single-object (falha com parâmetro nomeado; ver docs/integracoes/supabase.md).
   */
  async _rpc(functionName, body) {
    if (!this.supabaseUrl || !this.supabaseKey) {
      throw new Error('Configuração ausente: A2A_SUPABASE_URL e A2A_SUPABASE_KEY são obrigatórios para chamada RPC ao Supabase.');
    }

    const url = `${this.supabaseUrl}/rest/v1/rpc/${functionName}`;
    const headers = {
      'apikey': this.supabaseKey,
      'Authorization': `Bearer ${this.supabaseKey}`,
      'Content-Type': 'application/json',
      'Content-Profile': 'painel',
      'Accept-Profile': 'painel'
    };

    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body ?? {})
      });
    } catch (err) {
      const netErr = new Error(`Falha de rede ao conectar ao Supabase (${functionName}): ${err.message}`);
      netErr.isOffline = true;
      netErr.cause = err;
      throw netErr;
    }

    if (!response.ok) {
      // lê o corpo uma vez só: json() que falha já consumiu o corpo e o text() depois dava "Body has already been read"
      const bruto = await response.text().catch(() => '');
      let errBody;
      try {
        errBody = JSON.parse(bruto);
      } catch {
        errBody = bruto;
      }
      const msg = typeof errBody === 'object' && errBody?.message
        ? errBody.message
        : (typeof errBody === 'string' ? errBody : JSON.stringify(errBody));
      const codigo = typeof errBody === 'object' ? errBody?.code : undefined;
      let dica = '';
      if (codigo === 'PGRST202') {
        dica = ` | Dica: a função não existe com essa forma de chamada. Confira o formato do corpo ({"p": ...}, sem Prefer) e se a migration que cria "${functionName}" já foi aplicada no Supabase.`;
      } else if (response.status === 401) {
        dica = ' | Dica: chave ausente ou inválida (A2A_SUPABASE_KEY).';
      } else if (response.status === 403) {
        dica = ' | Dica: a chave de serviço só executa funções do schema painel; acesso direto a tabela é negado.';
      }
      const rpcErr = new Error(`Erro Supabase RPC (${functionName}, status ${response.status}${codigo ? `, ${codigo}` : ''}): ${msg}${dica}`);
      rpcErr.status = response.status;
      rpcErr.code = codigo;
      rpcErr.body = errBody;
      if (STATUS_FORA_DO_AR.has(response.status)) {
        rpcErr.isOffline = true;
      }
      throw rpcErr;
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return await response.json();
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  /** Funções de um único parâmetro jsonb chamado `p`: o JSON vai embrulhado em {"p": <json>} (objeto ou array). */
  async _rpcP(functionName, json) {
    return await this._rpc(functionName, { p: json });
  }

  async _api(method, path, body = null) {
    if (!this.apiUrl || !this.agentToken) {
      throw new Error('Configuração ausente: A2A_API_URL e A2A_AGENT_TOKEN são obrigatórios para chamada via API secundária.');
    }

    const url = `${this.apiUrl}${path}`;
    const headers = {
      'Authorization': `Bearer ${this.agentToken}`,
      'Content-Type': 'application/json'
    };

    let response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (err) {
      const netErr = new Error(`Falha de rede ao conectar à API A2A (${path}): ${err.message}`);
      netErr.isOffline = true;
      netErr.cause = err;
      throw netErr;
    }

    if (!response.ok) {
      // lê o corpo uma vez só: json() que falha já consumiu o corpo e o text() depois dava "Body has already been read"
      const bruto = await response.text().catch(() => '');
      let errBody;
      try {
        errBody = JSON.parse(bruto);
      } catch {
        errBody = bruto;
      }
      const apiErr = new Error(`Erro API A2A (${path}, status ${response.status}): ${JSON.stringify(errBody)}`);
      apiErr.status = response.status;
      apiErr.body = errBody;
      if (STATUS_FORA_DO_AR.has(response.status)) {
        apiErr.isOffline = true;
      }
      throw apiErr;
    }

    return await response.json();
  }

  async registerAgent({ slug, kind = 'grok_bot', display_name, host, capabilities = {} }) {
    const payload = {
      slug: slug || this.agentSlug,
      kind,
      display_name: display_name || slug || this.agentSlug,
      host: host || null,
      capabilities: capabilities || {}
    };

    if (this.mode === 'supabase') {
      return await this._rpcP('register_agent', payload);
    }
    return await this._api('POST', '/v1/agent/register', payload);
  }

  async ingestEvent(event) {
    return await this.ingestEvents([event]);
  }

  async ingestEvents(events) {
    if (!Array.isArray(events)) {
      throw new Error('ingestEvents espera um array de eventos.');
    }
    if (this.mode === 'supabase') {
      return await this._rpcP('ingest_events', events);
    }
    return await this._api('POST', '/v1/ingest/events', events);
  }

  async ingestContinuity(doc) {
    if (this.mode === 'supabase') {
      return await this._rpcP('ingest_continuity', doc);
    }
    return await this._api('POST', '/v1/ingest/continuity', doc);
  }

  async pullCommands({ agent, afterSeq = 0, limit = 20 } = {}) {
    const targetAgent = agent || this.agentSlug;
    if (this.mode === 'supabase') {
      return await this._rpc('pull_commands', {
        p_agent: targetAgent,
        p_after_seq: Number(afterSeq) || 0,
        p_limit: Number(limit) || 20
      });
    }
    return await this._api('GET', `/v1/agent/commands?after_seq=${afterSeq}&wait=10`);
  }

  async ackCommand({ id, status, result = null, error = null }) {
    if (this.mode === 'supabase') {
      return await this._rpc('ack_command', {
        p_id: id,
        p_status: status,
        p_result: result,
        p_error: error
      });
    }
    return await this._api('POST', `/v1/agent/commands/${id}/ack`, {
      status,
      at: new Date().toISOString(),
      result,
      error
    });
  }

  async getPacket(code) {
    if (this.mode === 'supabase') {
      return await this._rpc('get_packet', { p_code: code });
    }
    return await this._api('GET', `/v1/agent/packets/${encodeURIComponent(code)}`);
  }

  async claimPacket(code, agent) {
    const assignee = agent || this.agentSlug;
    if (this.mode === 'supabase') {
      return await this._rpc('claim_packet', {
        p_code: code,
        p_agent: assignee
      });
    }
    return await this._api('POST', `/v1/agent/packets/${encodeURIComponent(code)}/claim`, { agent: assignee });
  }

  async completePacket(code, agent, evidence) {
    const assignee = agent || this.agentSlug;
    if (this.mode === 'supabase') {
      return await this._rpc('complete_packet', {
        p_code: code,
        p_agent: assignee,
        p_evidence: evidence
      });
    }
    return await this._api('POST', `/v1/agent/packets/${encodeURIComponent(code)}/complete`, {
      agent: assignee,
      evidence
    });
  }

  async failPacket(code, agent, evidence = {}) {
    const assignee = agent || this.agentSlug;
    if (this.mode === 'supabase') {
      return await this._rpc('fail_packet', {
        p_code: code,
        p_agent: assignee,
        p_evidence: evidence
      });
    }
    return await this._api('POST', `/v1/agent/packets/${encodeURIComponent(code)}/fail`, {
      agent: assignee,
      evidence
    });
  }

  async listAccounts() {
    if (this.mode === 'supabase') {
      return await this._rpc('list_accounts', {});
    }
    return await this._api('GET', '/v1/agent/accounts');
  }

  async setAccountState(label, state, resetsAt = null) {
    if (this.mode === 'supabase') {
      return await this._rpc('set_account_state', {
        p_label: label,
        p_state: state,
        p_resets_at: resetsAt
      });
    }
    return await this._api('PUT', `/v1/agent/accounts/${encodeURIComponent(label)}/state`, {
      state,
      resets_at: resetsAt
    });
  }

  // ---------------------------------------------------------------- uso rápido: organização e dados (migration painel_uso_rapido)
  // Funções de parâmetro p jsonb; só existem pelo Supabase (chave de serviço). A porta secundária da API ainda não as tem.

  _exigirSupabase(nome) {
    if (this.mode !== 'supabase') {
      throw new Error(`A função '${nome}' precisa de A2A_SUPABASE_URL e A2A_SUPABASE_KEY (chave de serviço). A porta secundária (A2A_API_URL) ainda não tem essa rota.`);
    }
  }

  async _dados(funcao, payload) {
    this._exigirSupabase(funcao);
    return await this._rpcP(funcao, payload);
  }

  upsertProject(p) { return this._dados('upsert_project', p); }
  listProjects(p = {}) { return this._dados('list_projects', p); }
  upsertDemand(p) { return this._dados('upsert_demand', p); }
  listDemands(p = {}) { return this._dados('list_demands', p); }
  upsertTask(p) { return this._dados('upsert_task', p); }
  listTasks(p = {}) { return this._dados('list_tasks', p); }
  upsertCollection(p) { return this._dados('upsert_collection', p); }
  listCollections(p = {}) { return this._dados('list_collections', p); }
  putRecords(p) { return this._dados('put_records', p); }
  queryRecords(p) { return this._dados('query_records', p); }
  deleteRecord(p) { return this._dados('delete_record', p); }
  // Colab via Grok: o Grok lê as execuções do Colab e as grava aqui (painel.upsert_colab_job / painel.list_colab_jobs)
  upsertColabJob(p) { return this._dados('upsert_colab_job', p); }
  listColabJobs(p = {}) { return this._dados('list_colab_jobs', p); }
  // Registro permanente de tarefas (troca de contas): worker_links e a VM do Colab ligada (painel.registro_tarefas)
  registroTarefaGravar(p) { return this._dados('registro_tarefa_gravar', p); }
  registroTarefaEstado(p) { return this._dados('registro_tarefa_estado', p); }
  registroTarefaWorkerLink(p) { return this._dados('registro_tarefa_worker_link', p); }
  registroTarefasListar(p = {}) { return this._dados('registro_tarefas_listar', p); }
  // Clientes e CRM (seção Clientes do painel): as mesmas funções que a tela e o Vega usam
  upsertClient(p) { return this._dados('upsert_client', p); }
  listClients(p = {}) { return this._dados('list_clients', p); }
  getClient(p) { return this._dados('get_client', p); }
  upsertClientActivity(p) { return this._dados('upsert_client_activity', p); }
  upsertCrmDeal(p) { return this._dados('upsert_crm_deal', p); }
  listCrm(p = {}) { return this._dados('list_crm', p); }

  // Frota do Grok (D1): bots por papel, agentes hospedados, conversa com agentes e avisos do painel.
  registerGrokBot(p) { return this._dados('register_grok_bot', p); }
  upsertHostedAgent(p) { return this._dados('upsert_hosted_agent', p); }
  listFleet(p = {}) { return this._dados('list_fleet', p); }
  postAgentMessage(p) { return this._dados('post_agent_message', p); }
  listAgentMessages(p = {}) { return this._dados('list_agent_messages', p); }
  talkToAgent(p) { return this._dados('talk_to_agent', p); }
  postSystemNotice(p) { return this._dados('post_system_notice', p); }
  listSystemNotices(p = {}) { return this._dados('list_system_notices', p); }

  // Métricas de velocidade (2026-10-30): o banco calcula; o bot grava o horário real do que já sabe.
  speedMetrics(dias = 7) { this._exigirSupabase('metricas_de_velocidade'); return this._rpc('metricas_de_velocidade', { dias }); }
  recordTiming(p) { return this._dados('record_timing', p); }
  upsertWorker(p) { return this._dados('upsert_worker', p); }
  radioPendentes(p = {}) { return this._dados('radio_pendentes', p); }
  radioGravar(p) { return this._dados('radio_gravar', p); }
  manualDeBordo(p = {}) { return this._dados('list_manual_de_bordo', p); }
  // Cofre de acessos (2026-10-30): logins, senhas (no Vault), 2FA e tutorial de uso de cada serviço.
  manualGravar(p) { return this._dados('manual_gravar', p); }
  acessoGravar(p) { return this._dados('acesso_gravar', p); }
  acessoLer(p) { return this._dados('acesso_ler', p); }
  acessoListar(p = {}) { return this._dados('acesso_listar', p); }
  // Spider e Despachante (MET, 2026-10-30)
  despacharSugestao(p) { return this._dados('despachar_sugestao', p); }
  lotacao(p = {}) { return this._dados('lotacao', p); }
  spiderCasos(p = {}) { return this._dados('spider_casos', p); }
  spiderCiclo(p = {}) { return this._dados('spider_ciclo', p); }
  ritualLista(p = {}) { return this._dados('ritual_lista', p); }
  // Orientações do Gabriel (MET, 2026-10-31)
  orientacaoGravar(p) { return this._dados('orientacao_gravar', p); }
  orientacaoListar(p = {}) { return this._dados('orientacao_listar', p); }
  orientacoesMd(p = {}) { return this._dados('orientacoes_md', p); }
  orientacaoCandidatas(p = {}) { return this._dados('orientacao_candidatas', p); }
}
