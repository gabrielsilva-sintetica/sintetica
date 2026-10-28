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

  async _rpc(functionName, body, singleObject = false) {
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

    if (singleObject) {
      headers['Prefer'] = 'params=single-object';
    }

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
      let errBody;
      try {
        errBody = await response.json();
      } catch {
        errBody = await response.text();
      }
      const msg = typeof errBody === 'object' && errBody?.message
        ? errBody.message
        : (typeof errBody === 'string' ? errBody : JSON.stringify(errBody));
      const rpcErr = new Error(`Erro Supabase RPC (${functionName}, status ${response.status}): ${msg}`);
      rpcErr.status = response.status;
      rpcErr.body = errBody;
      if (response.status >= 500) {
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
      let errBody;
      try {
        errBody = await response.json();
      } catch {
        errBody = await response.text();
      }
      const apiErr = new Error(`Erro API A2A (${path}, status ${response.status}): ${JSON.stringify(errBody)}`);
      apiErr.status = response.status;
      apiErr.body = errBody;
      if (response.status >= 500) {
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
      return await this._rpc('register_agent', payload, true);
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
      return await this._rpc('ingest_events', events, true);
    }
    return await this._api('POST', '/v1/ingest/events', events);
  }

  async ingestContinuity(doc) {
    if (this.mode === 'supabase') {
      return await this._rpc('ingest_continuity', doc, true);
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
      }, false);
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
      }, false);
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
      return await this._rpc('get_packet', { p_code: code }, false);
    }
    return await this._api('GET', `/v1/agent/packets/${encodeURIComponent(code)}`);
  }

  async claimPacket(code, agent) {
    const assignee = agent || this.agentSlug;
    if (this.mode === 'supabase') {
      return await this._rpc('claim_packet', {
        p_code: code,
        p_agent: assignee
      }, false);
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
      }, false);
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
      }, false);
    }
    return await this._api('POST', `/v1/agent/packets/${encodeURIComponent(code)}/fail`, {
      agent: assignee,
      evidence
    });
  }

  async listAccounts() {
    if (this.mode === 'supabase') {
      return await this._rpc('list_accounts', {}, false);
    }
    return await this._api('GET', '/v1/agent/accounts');
  }

  async setAccountState(label, state, resetsAt = null) {
    if (this.mode === 'supabase') {
      return await this._rpc('set_account_state', {
        p_label: label,
        p_state: state,
        p_resets_at: resetsAt
      }, false);
    }
    return await this._api('PUT', `/v1/agent/accounts/${encodeURIComponent(label)}/state`, {
      state,
      resets_at: resetsAt
    });
  }
}
