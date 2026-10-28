/**
 * mock_cursor_server.js — Servidor falso para testes de integração da API do Cursor.
 * 
 * Implementa os endpoints oficiais do Cursor Cloud Agents:
 * - POST /v1/agents
 * - GET /v1/agents/:id/runs/:runId
 */

import http from 'node:http';

export function createMockCursorServer(options = {}) {
  const agents = new Map();
  const runs = new Map();
  let pollCounts = new Map();

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    res.setHeader('Content-Type', 'application/json');

    // POST /v1/agents
    if (req.method === 'POST' && pathname === '/v1/agents') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body);
          const agentId = `agent-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          const runId = `run-${Date.now()}`;

          agents.set(agentId, { id: agentId, payload });
          runs.set(`${agentId}:${runId}`, {
            id: runId,
            agent_id: agentId,
            status: 'RUNNING',
            branch: payload.repos?.[0]?.startingRef ? `cursor/${payload.repos[0].startingRef}` : 'cursor/patch-1',
            pr_url: 'https://github.com/gabrielsilva-sintetica/sintetica/pull/42',
            commit_sha: 'e5f6a1b2c3d4'
          });
          pollCounts.set(`${agentId}:${runId}`, 0);

          res.statusCode = 200;
          res.end(JSON.stringify({
            id: agentId,
            run_id: runId,
            status: 'CREATING',
            agent: { id: agentId },
            initial_run: { id: runId, status: 'RUNNING' }
          }));
        } catch (err) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // GET /v1/agents/:id/runs/:runId
    const runMatch = pathname.match(/^\/v1\/agents\/([^/]+)\/runs\/([^/]+)$/);
    if (req.method === 'GET' && runMatch) {
      const agentId = decodeURIComponent(runMatch[1]);
      const runId = decodeURIComponent(runMatch[2]);
      const key = `${agentId}:${runId}`;

      const run = runs.get(key);
      if (!run) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Run not found' }));
        return;
      }

      const count = (pollCounts.get(key) || 0) + 1;
      pollCounts.set(key, count);

      // Simula transição para FINISHED após 2 checagens
      if (count >= 2) {
        run.status = 'FINISHED';
      }

      res.statusCode = 200;
      res.end(JSON.stringify({
        id: run.id,
        agent_id: agentId,
        status: run.status,
        target_branch: run.branch,
        pr_url: run.pr_url,
        commit_sha: run.commit_sha
      }));
      return;
    }

    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  });

  return {
    server,
    listen: (port = 0) => new Promise(resolve => server.listen(port, () => resolve(server.address().port))),
    close: () => new Promise(resolve => server.close(resolve))
  };
}
