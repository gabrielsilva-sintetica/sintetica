import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function sanitize(str) {
  return String(str).replace(/[^a-zA-Z0-9_-]/g, '_');
}

/** Escrita atômica: o ouvinte varre a pasta a cada poucos segundos e nunca pode ler um arquivo pela metade. */
function gravarAtomico(filePath, texto) {
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, texto, 'utf-8');
  fs.renameSync(tmp, filePath);
}

const hashDe = (obj) => crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex').slice(0, 16);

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
    const fileName = `rpc_${sanitize(fn)}_${hashDe({ fn, payload })}.json`;
    const filePath = path.join(this.outboxDir, fileName);
    gravarAtomico(filePath, JSON.stringify({ type: 'rpc', saved_at: new Date().toISOString(), fn, data: payload }, null, 2));
    return { fileName, filePath };
  }

  /**
   * Escrita de função com parâmetros nomeados (ex.: ack_command: p_id, p_status...), que não leva o embrulho {"p": ...}.
   * Mesmo conteúdo, mesmo arquivo.
   */
  saveRpcNomeado(fn, body) {
    this.ensureDir();
    const fileName = `rpcn_${sanitize(fn)}_${hashDe({ fn, body })}.json`;
    const filePath = path.join(this.outboxDir, fileName);
    gravarAtomico(filePath, JSON.stringify({ type: 'rpc_nomeado', saved_at: new Date().toISOString(), fn, data: body }, null, 2));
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
    gravarAtomico(filePath, JSON.stringify({ type: 'event', saved_at: new Date().toISOString(), data: event }, null, 2));
    return { fileName, filePath };
  }

  saveContinuity(doc) {
    this.ensureDir();
    const key = doc.content_hash || `cont_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const fileName = `continuity_${sanitize(key)}.json`;
    const filePath = path.join(this.outboxDir, fileName);
    gravarAtomico(filePath, JSON.stringify({ type: 'continuity', saved_at: new Date().toISOString(), data: doc }, null, 2));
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

  /**
   * Envia um envelope: {ok:true} ou {ok:false, erro, offline?}.
   * Tipos: event, continuity, rpc, rpc_nomeado e lote (`data.itens`: lista de envelopes).
   */
  async enviarItem(item, client) {
    try {
      if (item.type === 'event') {
        const res = await client.ingestEvents([item.data]);
        if ((res.accepted || 0) + (res.duplicated || 0) > 0) return { ok: true };
        return { ok: false, erro: res.rejected?.[0]?.reason || 'evento não aceito' };
      }
      if (item.type === 'continuity') {
        const res = await client.ingestContinuity(item.data);
        if (res.status === 'accepted' || res.status === 'duplicated') return { ok: true };
        return { ok: false, erro: res.status };
      }
      if (item.type === 'rpc') {
        const res = await client._dados(item.fn, item.data);
        if (Array.isArray(res?.rejected) && res.rejected.length > 0) {
          // registros recusados pela regra (ex.: json_schema): reenviar não resolve; fica na fila para o agente corrigir
          return { ok: false, erro: `registros recusados: ${JSON.stringify(res.rejected).slice(0, 300)}` };
        }
        return { ok: true };
      }
      if (item.type === 'rpc_nomeado') {
        try {
          await client._rpc(item.fn, item.data);
        } catch (err) {
          // ack de comando que já foi encerrado (P0002, visto nos bots reais em 03/11): reenviar nunca resolve, o ack já não faz falta
          if (item.fn === 'ack_command' && err.code === 'P0002') return { ok: true, descartado: err.message };
          throw err;
        }
        return { ok: true };
      }
      return { ok: false, erro: `tipo de envelope desconhecido: ${item.type}` };
    } catch (err) {
      return { ok: false, erro: err.message, offline: !!err.isOffline };
    }
  }

  async flush(client) {
    const items = this.list();
    if (items.length === 0) {
      return { total: 0, flushed: 0, remaining: 0, errors: [] };
    }

    let flushed = 0;
    const errors = [];
    let offline = false;
    // o ouvinte e o `a2a fila reenviar` podem varrer ao mesmo tempo: quem chegar depois acha o arquivo já levado
    const apagar = (f) => {
      try { fs.unlinkSync(f); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    };

    for (const item of items) {
      if (item.type === 'corrupted') continue;
      if (item.type === 'lote') {
        const restantes = [];
        for (const sub of Array.isArray(item.data?.itens) ? item.data.itens : []) {
          const r = offline ? { ok: false, erro: 'rede fora do ar', offline: true } : await this.enviarItem(sub, client);
          if (r.ok) {
            flushed++;
          } else {
            restantes.push(sub);
            errors.push({ file: item.fileName, error: r.erro });
            if (r.offline) offline = true;
          }
        }
        if (restantes.length === 0) apagar(item.filePath);
        else gravarAtomico(item.filePath, JSON.stringify({ type: 'lote', saved_at: item.saved_at, data: { itens: restantes } }, null, 2));
        if (offline) break;
        continue;
      }
      const r = await this.enviarItem(item, client);
      if (r.ok) {
        apagar(item.filePath);
        flushed++;
      } else {
        errors.push({ file: item.fileName, error: r.erro });
        if (r.offline) {
          offline = true;
          break; // rede ou servidor fora do ar: não adianta tentar o resto agora
        }
      }
    }

    return {
      total: items.length,
      flushed,
      remaining: this.list().length,
      errors,
      ...(offline ? { offline: true } : {})
    };
  }
}
