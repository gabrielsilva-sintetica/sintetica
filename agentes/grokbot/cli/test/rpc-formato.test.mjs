import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { MockSupabaseServer } from './mock-supabase.js';
import { A2AClient } from '../src/client.js';

// Erro de contrato provado contra o PostgREST real (v16.2): funções com parâmetro nomeado `p jsonb`
// NÃO aceitam `Prefer: params=single-object`. O corpo certo é {"p": <json>} (objeto ou array), sem Prefer.
describe('Formato de chamada RPC das funções de parâmetro p jsonb', () => {
  let mock;
  let url;
  let client;
  const chave = 'chave-de-teste-mock';

  before(async () => {
    mock = new MockSupabaseServer(9890);
    url = await mock.start();
    client = new A2AClient({ supabaseUrl: url, supabaseKey: chave, agentSlug: 'grok-bot-1' });
  });

  after(async () => {
    await mock.stop();
  });

  const cabecalhos = (extra = {}) => ({
    apikey: chave,
    Authorization: `Bearer ${chave}`,
    'Content-Type': 'application/json',
    'Content-Profile': 'painel',
    'Accept-Profile': 'painel',
    ...extra
  });
  const chamar = (func, corpo, extra) => fetch(`${url}/rest/v1/rpc/${func}`, { method: 'POST', headers: cabecalhos(extra), body: JSON.stringify(corpo) });

  test('o mock recusa o formato antigo (Prefer: params=single-object) com 404 PGRST202, como o PostgREST', async () => {
    const res = await chamar('register_agent', { slug: 'x', kind: 'gpt' }, { Prefer: 'params=single-object' });
    assert.strictEqual(res.status, 404);
    assert.strictEqual((await res.json()).code, 'PGRST202');
  });

  test('o mock recusa corpo sem o embrulho {"p": ...}, objeto ou array', async () => {
    const objeto = await chamar('register_agent', { slug: 'x', kind: 'gpt' });
    assert.strictEqual(objeto.status, 404);
    assert.strictEqual((await objeto.json()).code, 'PGRST202');
    const array = await chamar('ingest_events', []);
    assert.strictEqual(array.status, 404);
    assert.strictEqual((await array.json()).code, 'PGRST202');
  });

  test('o mock aceita o formato novo {"p": ...}', async () => {
    const res = await chamar('register_agent', { p: { slug: 'x', kind: 'gpt' } });
    assert.strictEqual(res.status, 200);
    const lote = await chamar('ingest_events', { p: [] });
    assert.strictEqual(lote.status, 200);
  });

  test('o cliente embrulha register_agent, ingest_events e ingest_continuity em {"p": ...} e nunca manda Prefer', async () => {
    mock.calls.length = 0;
    await client.registerAgent({ slug: 'grok-bot-1', kind: 'grok_bot' });
    await client.ingestEvents([{
      schema: 'a2a.event.v1', idempotency_key: 'formato:1', occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' }, type: 'note', summary: 'x', data: {}
    }]);
    await client.ingestEvent({
      schema: 'a2a.event.v1', idempotency_key: 'formato:2', occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' }, type: 'note', summary: 'y', data: {}
    });
    await client.ingestContinuity({ schema: 'a2a.continuity.v1', project: 'painel-a2a', repo: 'r', path: 'p.md', kind: 'execution_md', content_hash: 'h', saved_by: 'grok-bot-1' });

    const por = Object.fromEntries(mock.calls.map(c => [c.func + ':' + (mock.calls.filter(x => x.func === c.func).indexOf(c)), c]));
    assert.deepStrictEqual(Object.keys(por['register_agent:0'].body), ['p']);
    assert.strictEqual(por['register_agent:0'].body.p.slug, 'grok-bot-1');
    assert.ok(Array.isArray(por['ingest_events:0'].body.p), 'ingest_events leva um array em p');
    assert.ok(Array.isArray(por['ingest_events:1'].body.p), 'ingestEvent também vai pelo lote');
    assert.deepStrictEqual(Object.keys(por['ingest_continuity:0'].body), ['p']);
    for (const c of mock.calls) {
      assert.strictEqual(c.headers['prefer'], undefined, `${c.func} não pode mandar Prefer`);
      assert.strictEqual(c.headers['content-profile'], 'painel');
    }
  });

  test('funções de parâmetros nomeados continuam com os parâmetros soltos no corpo', async () => {
    mock.calls.length = 0;
    await client.pullCommands({ agent: 'grok-bot-1', afterSeq: 3, limit: 5 });
    await client.listAccounts();
    assert.deepStrictEqual(mock.calls[0].body, { p_agent: 'grok-bot-1', p_after_seq: 3, p_limit: 5 });
    assert.deepStrictEqual(mock.calls[1].body, {});
  });

  test('erro PGRST202 vira mensagem que aponta a causa provável', async () => {
    const quebrado = new A2AClient({ supabaseUrl: url, supabaseKey: chave });
    await assert.rejects(() => quebrado._rpc('upsert_project', { slug: 'sem-embrulho' }), (err) => {
      assert.strictEqual(err.status, 404);
      assert.match(err.message, /PGRST202/);
      assert.match(err.message, /migration|formato/i);
      return true;
    });
  });
});
