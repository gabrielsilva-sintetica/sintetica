import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { MockSupabaseServer } from './mock-supabase.js';
import { A2AClient } from '../src/client.js';
import { OutboxManager } from '../src/outbox.js';

describe('Aceite A7-3: Resiliência offline e reenvio sem duplicar', () => {
  let mockServer;
  let testOutboxDir;
  let outbox;
  let client;

  before(async () => {
    testOutboxDir = path.join(os.tmpdir(), `a2a-outbox-test-${Date.now()}`);
    outbox = new OutboxManager(testOutboxDir);
    mockServer = new MockSupabaseServer(9877);
    client = new A2AClient({
      supabaseUrl: 'http://localhost:9877',
      supabaseKey: 'test-key',
      agentSlug: 'grok-bot-1'
    });
  });

  after(async () => {
    if (mockServer) await mockServer.stop();
    if (fs.existsSync(testOutboxDir)) {
      fs.rmSync(testOutboxDir, { recursive: true, force: true });
    }
  });

  test('3 eventos são salvos na outbox quando o servidor está desligado e reenviados com sucesso ao religar', async () => {
    // 1. Servidor está desligado
    const events = [
      {
        schema: 'a2a.event.v1',
        idempotency_key: 'grok-bot-1:run-off:note:1',
        occurred_at: new Date().toISOString(),
        reporter: { agent: 'grok-bot-1' },
        type: 'note',
        summary: 'Evento offline 1',
        data: { step: 1 }
      },
      {
        schema: 'a2a.event.v1',
        idempotency_key: 'grok-bot-1:run-off:note:2',
        occurred_at: new Date().toISOString(),
        reporter: { agent: 'grok-bot-1' },
        type: 'note',
        summary: 'Evento offline 2',
        data: { step: 2 }
      },
      {
        schema: 'a2a.event.v1',
        idempotency_key: 'grok-bot-1:run-off:note:3',
        occurred_at: new Date().toISOString(),
        reporter: { agent: 'grok-bot-1' },
        type: 'note',
        summary: 'Evento offline 3',
        data: { step: 3 }
      }
    ];

    // Tentativa de envio falha e vai para a outbox
    for (const evt of events) {
      try {
        await client.ingestEvent(evt);
        assert.fail('Deveria ter falhado pois o servidor está offline');
      } catch (err) {
        assert.ok(err.isOffline);
        outbox.saveEvent(evt);
      }
    }

    // Verifica que 3 arquivos estão na outbox
    const queuedItems = outbox.list();
    assert.strictEqual(queuedItems.length, 3, 'Devem existir 3 eventos na fila da outbox');

    // 2. Servidor volta a ficar online
    await mockServer.start();

    // 3. Reenvio da fila
    const flushRes = await outbox.flush(client);
    assert.strictEqual(flushRes.flushed, 3, 'Todos os 3 eventos devem ser reenviados com sucesso');
    assert.strictEqual(flushRes.remaining, 0, 'Nenhum evento restante na outbox');

    // 4. Teste de não duplicação: tentar reenviar os mesmos 3 eventos
    const reSend = await client.ingestEvents(events);
    assert.strictEqual(reSend.accepted, 0, 'Nenhum deve ser aceito como novo');
    assert.strictEqual(reSend.duplicated, 3, 'Todos os 3 devem ser marcados como duplicados');
  });
});
