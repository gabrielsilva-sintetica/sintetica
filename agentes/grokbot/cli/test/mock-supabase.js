import http from 'node:http';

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
      { label: 'claude-max-2', provider: 'anthropic', tier: 'max_5x', state: 'active', limit_resets_at: null, failover_order: 2 }
    ];
    this.seenIdempotencyKeys = new Set();
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server = http.createServer(async (req, res) => {
        const url = new URL(req.url, `http://localhost:${this.port}`);
        const rpcMatch = url.pathname.match(/^\/rest\/v1\/rpc\/([a-zA-Z0-9_]+)$/);

        if (!rpcMatch) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Rota não encontrada no mock' }));
          return;
        }

        const functionName = rpcMatch[1];
        let bodyRaw = '';
        req.on('data', chunk => { bodyRaw += chunk; });
        req.on('end', () => {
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
            res.end(JSON.stringify({ message: err.message, code: err.code }));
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
      } else {
        resolve();
      }
    });
  }

  _handleRpc(func, body, headers) {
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
        if (!body.p_evidence) {
          const err = new Error('evidencia_obrigatoria');
          err.status = 400;
          throw err;
        }
        return { status: 'completed', code: body.p_code };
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

      default: {
        const err = new Error(`Função RPC '${func}' não suportada no mock`);
        err.status = 404;
        throw err;
      }
    }
  }
}
