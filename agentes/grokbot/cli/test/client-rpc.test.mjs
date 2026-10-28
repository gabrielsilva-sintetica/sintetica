import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { MockSupabaseServer } from './mock-supabase.js';
import { A2AClient } from '../src/client.js';

describe('Cliente RPC Supabase (a2a client)', () => {
  let mockServer;
  let client;

  before(async () => {
    mockServer = new MockSupabaseServer(9876);
    const url = await mockServer.start();
    client = new A2AClient({
      supabaseUrl: url,
      supabaseKey: 'test-service-key-mock',
      agentSlug: 'grok-bot-1'
    });
  });

  after(async () => {
    await mockServer.stop();
  });

  test('registerAgent registra agente com sucesso', async () => {
    const res = await client.registerAgent({
      slug: 'grok-bot-1',
      kind: 'grok_bot',
      display_name: 'Grok Bot 1',
      host: 'local-test',
      capabilities: { terminal: true }
    });
    assert.ok(res.agent_id);
  });

  test('ingestEvents aceita lote de eventos', async () => {
    const event1 = {
      schema: 'a2a.event.v1',
      idempotency_key: 'grok-bot-1:run-1:note:1',
      occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' },
      type: 'note',
      summary: 'Nota de teste',
      data: { msg: 'ok' }
    };

    const res = await client.ingestEvents([event1]);
    assert.strictEqual(res.accepted, 1);
    assert.strictEqual(res.duplicated, 0);

    // Reenvio idempotente
    const resDup = await client.ingestEvents([event1]);
    assert.strictEqual(resDup.accepted, 0);
    assert.strictEqual(resDup.duplicated, 1);
  });

  test('pullCommands e ackCommand funcionam com cursor', async () => {
    mockServer.commands = [
      {
        id: 'cmd-1',
        seq: 10,
        target: { agent: 'grok-bot-1' },
        kind: 'send_message',
        payload: { text: 'olá' }
      },
      {
        id: 'cmd-2',
        seq: 12,
        target: { agent: 'grok-bot-1' },
        kind: 'send_message',
        payload: { text: 'segundo comando' }
      }
    ];

    const cmds = await client.pullCommands({ agent: 'grok-bot-1', afterSeq: 9 });
    assert.strictEqual(cmds.length, 2);

    const ackRes = await client.ackCommand({ id: 'cmd-1', status: 'done', result: { ok: true } });
    assert.strictEqual(ackRes.status, 'done');
  });

  test('packet claim e complete com evidência', async () => {
    mockServer.packets.set('A7', {
      status: 'dispatched',
      body: { title: 'Grok Bot Kit' }
    });

    const packet = await client.getPacket('A7');
    assert.strictEqual(packet.code, 'A7');

    const claim = await client.claimPacket('A7', 'grok-bot-1');
    assert.strictEqual(claim.status, 'claimed');

    const complete = await client.completePacket('A7', 'grok-bot-1', { tests: 'passed' });
    assert.strictEqual(complete.status, 'completed');
  });

  test('listAccounts e setAccountState', async () => {
    const accounts = await client.listAccounts();
    assert.ok(Array.isArray(accounts));
    assert.ok(accounts.length >= 2);

    const updated = await client.setAccountState('claude-max-1', 'limit_reached', '2026-10-28T09:00:00Z');
    assert.strictEqual(updated.state, 'limit_reached');
  });
});
