import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function sanitize(str) {
  return String(str).replace(/[^a-zA-Z0-9_-]/g, '_');
}

export class OutboxManager {
  constructor(outboxDir) {
    this.outboxDir = outboxDir;
  }

  /**
   * Guarda uma escrita de uso rápido (upsert_*, put_records, delete_record) para reenviar depois.
   * O nome do arquivo vem do conteúdo (hash): repetir a mesma escrita não cria outro arquivo.
   * Reenvio idempotente: upserts por slug, registros por key. Registro SEM key pode duplicar se a 1ª tentativa tiver
   * chegado ao banco e só a resposta se perdeu; por isso o guia manda sempre usar key.
   */
  saveRpc(fn, payload) {
    this.ensureDir();
    const hash = crypto.createHash('sha256').update(JSON.stringify({ fn, payload })).digest('hex').slice(0, 16);
    const fileName = `rpc_${sanitize(fn)}_${hash}.json`;
    const filePath = path.join(this.outboxDir, fileName);
    const envelope = {
      type: 'rpc',
      saved_at: new Date().toISOString(),
      fn,
      data: payload
    };
    fs.writeFileSync(filePath, JSON.stringify(envelope, null, 2), 'utf-8');
    return { fileName, filePath };
  }

  ensureDir() {
    if (!fs.existsSync(this.outboxDir)) {
      fs.mkdirSync(this.outboxDir, { recursive: true });
    }
  }

  saveEvent(event) {
    this.ensureDir();
    const key = event.idempotency_key || `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fileName = `event_${sanitize(key)}.json`;
    const filePath = path.join(this.outboxDir, fileName);
    const envelope = {
      type: 'event',
      saved_at: new Date().toISOString(),
      data: event
    };
    fs.writeFileSync(filePath, JSON.stringify(envelope, null, 2), 'utf-8');
    return { fileName, filePath };
  }

  saveContinuity(doc) {
    this.ensureDir();
    const key = doc.content_hash || `cont_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fileName = `continuity_${sanitize(key)}.json`;
    const filePath = path.join(this.outboxDir, fileName);
    const envelope = {
      type: 'continuity',
      saved_at: new Date().toISOString(),
      data: doc
    };
    fs.writeFileSync(filePath, JSON.stringify(envelope, null, 2), 'utf-8');
    return { fileName, filePath };
  }

  list() {
    if (!fs.existsSync(this.outboxDir)) return [];
    const files = fs.readdirSync(this.outboxDir).filter(f => f.endsWith('.json'));
    const items = [];
    for (const f of files) {
      const fullPath = path.join(this.outboxDir, f);
      try {
        const raw = fs.readFileSync(fullPath, 'utf-8');
        const parsed = JSON.parse(raw);
        items.push({
          fileName: f,
          filePath: fullPath,
          type: parsed.type,
          ...(parsed.fn ? { fn: parsed.fn } : {}),
          saved_at: parsed.saved_at,
          data: parsed.data
        });
      } catch (err) {
        items.push({
          fileName: f,
          filePath: fullPath,
          type: 'corrupted',
          error: err.message
        });
      }
    }
    return items;
  }

  async flush(client) {
    const items = this.list();
    if (items.length === 0) {
      return { total: 0, flushed: 0, remaining: 0, errors: [] };
    }

    let flushed = 0;
    const errors = [];

    for (const item of items) {
      if (item.type === 'corrupted') continue;
      try {
        if (item.type === 'event') {
          const res = await client.ingestEvents([item.data]);
          if ((res.accepted || 0) + (res.duplicated || 0) > 0) {
            fs.unlinkSync(item.filePath);
            flushed++;
          } else if (res.rejected && res.rejected.length > 0) {
            errors.push({ file: item.fileName, error: res.rejected[0].reason });
          }
        } else if (item.type === 'continuity') {
          const res = await client.ingestContinuity(item.data);
          if (res.status === 'accepted' || res.status === 'duplicated') {
            fs.unlinkSync(item.filePath);
            flushed++;
          } else {
            errors.push({ file: item.fileName, error: res.status });
          }
        } else if (item.type === 'rpc') {
          const res = await client._dados(item.fn, item.data);
          if (Array.isArray(res?.rejected) && res.rejected.length > 0) {
            // registros recusados pela regra (ex.: json_schema): reenviar não resolve; fica na fila para o agente corrigir
            errors.push({ file: item.fileName, error: `registros recusados: ${JSON.stringify(res.rejected).slice(0, 300)}` });
          } else {
            fs.unlinkSync(item.filePath);
            flushed++;
          }
        }
      } catch (err) {
        errors.push({ file: item.fileName, error: err.message });
        if (err.isOffline) {
          // If network / server is down, stop flushing remaining items
          break;
        }
      }
    }

    const remaining = this.list().length;
    return {
      total: items.length,
      flushed,
      remaining,
      errors
    };
  }
}
