/**
 * adapter-cloud-api.js — Adaptador oficial para a API de Cloud Agents do Cursor.
 * 
 * Documentação oficial:
 * - Base URL: https://api.cursor.com/v1/agents
 * - Auth: Authorization: Bearer <CURSOR_API_KEY> (ou Basic auth)
 * - Criação: POST /v1/agents com payload { prompt, repos, autoCreatePR, workOnCurrentBranch }
 * - Acompanhamento: GET /v1/agents/{id}/runs/{runId}
 * - Streaming: GET /v1/agents/{id}/runs/{runId}/stream
 */

export class CursorCloudApiAdapter {
  constructor(config = {}) {
    this.baseUrl = (config.baseUrl || process.env.CURSOR_API_URL || 'https://api.cursor.com').replace(/\/$/, '');
    this.apiKey = config.apiKey || process.env.CURSOR_API_KEY || '';
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  /**
   * Envia o prompt e a configuração do repositório para iniciar um Cloud Agent.
   * @param {object} payload - Estrutura gerada por packetToCursorApiPayload
   * @returns {Promise<{ agentId: string, runId: string, status: string, raw: object }>}
   */
  async launchAgent(payload) {
    const url = `${this.baseUrl}/v1/agents`;
    const response = await this.fetchFn(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Erro na API do Cursor (HTTP ${response.status}): ${errText}`);
    }

    const data = await response.json();
    return {
      agentId: data.id || data.agent_id || data.agent?.id,
      runId: data.run_id || data.run?.id || data.initial_run?.id || 'run-initial',
      status: data.status || data.run?.status || 'CREATING',
      raw: data
    };
  }

  /**
   * Consulta o estado atual de uma execução do Cloud Agent.
   * @param {string} agentId 
   * @param {string} runId 
   * @returns {Promise<{ status: string, branch?: string, prUrl?: string, commitSha?: string, error?: string, raw: object }>}
   */
  async getRunStatus(agentId, runId) {
    const url = `${this.baseUrl}/v1/agents/${encodeURIComponent(agentId)}/runs/${encodeURIComponent(runId)}`;
    const response = await this.fetchFn(url, {
      method: 'GET',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Erro ao consultar status na API do Cursor (HTTP ${response.status}): ${errText}`);
    }

    const data = await response.json();
    const status = (data.status || data.state || 'UNKNOWN').toUpperCase();

    return {
      status, // CREATING, RUNNING, FINISHED, FAILED
      branch: data.branch || data.target_branch || data.git?.branch,
      prUrl: data.pr_url || data.pull_request?.html_url || data.git?.pr_url,
      commitSha: data.commit_sha || data.commit?.sha || data.git?.commit_sha,
      error: data.error || data.failure_reason,
      raw: data
    };
  }

  /**
   * Aguarda a conclusão da execução com polling seguro e callback de progresso.
   * @param {string} agentId 
   * @param {string} runId 
   * @param {object} [options]
   * @param {number} [options.intervalMs] - Intervalo entre checagens (padrão 5000 ms)
   * @param {number} [options.timeoutMs] - Tempo máximo de espera (padrão 15 min)
   * @param {Function} [options.onProgress] - Callback chamado a cada verificação
   * @returns {Promise<object>}
   */
  async pollUntilDone(agentId, runId, options = {}) {
    const intervalMs = options.intervalMs || 5000;
    const timeoutMs = options.timeoutMs || 15 * 60 * 1000;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const runInfo = await this.getRunStatus(agentId, runId);
      
      if (options.onProgress) {
        options.onProgress(runInfo, Math.floor((Date.now() - startTime) / 1000));
      }

      if (runInfo.status === 'FINISHED' || runInfo.status === 'COMPLETED' || runInfo.status === 'SUCCESS') {
        return runInfo;
      }

      if (runInfo.status === 'FAILED' || runInfo.status === 'ERROR' || runInfo.status === 'CANCELED') {
        throw new Error(`Cloud Agent finalizou com erro (${runInfo.status}): ${runInfo.error || 'Falha na execução'}`);
      }

      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error(`Timeout atingido aguardando execução do Cursor Cloud Agent (${timeoutMs / 1000}s).`);
  }
}
