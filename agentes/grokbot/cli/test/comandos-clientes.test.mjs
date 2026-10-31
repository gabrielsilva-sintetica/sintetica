import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { a2a } from './helpers.mjs';
import { reaisParaCentavos } from '../src/comandos-clientes.js';

describe('Clientes e CRM pelo CLI (e2e contra o servidor falso)', () => {
  let mock;
  let url;
  let home;
  before(async () => {
    mock = new MockSupabaseServer(9893);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-clientes-'));
    mock.calls.length = 0;
  });
  const ultimo = (func) => mock.calls.filter((c) => c.func === func).at(-1);

  test('cliente upsert monta o payload de upsert_client com listas e o agente como autor', async () => {
    const r = await a2a(['cliente', 'upsert', 'iocus', '--nome', 'IOCUS Park Indoor', '--status', 'active', '--repos', 'iocusapp/iocus', '--projetos', 'iocus'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('upsert_client').body.p;
    assert.deepStrictEqual(p.repos, ['iocusapp/iocus']);
    assert.deepStrictEqual(p.projects, ['iocus']);
    assert.strictEqual(p.slug, 'iocus');
    assert.ok(p.created_by);
  });

  test('cliente atividade grava em upsert_client_activity com tipo padrão note', async () => {
    const r = await a2a(['cliente', 'atividade', 'iocus', '--titulo', 'Auditoria do PR #231', '--chave', 'audit-231'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('upsert_client_activity').body.p;
    assert.strictEqual(p.client, 'iocus');
    assert.strictEqual(p.kind, 'note');
    assert.strictEqual(p.key, 'audit-231');
  });

  test('crm negocio upsert converte o ticket em centavos e exige cliente e título', async () => {
    const r = await a2a(['crm', 'negocio', 'upsert', '--cliente', 'faenol', '--titulo', 'Gestão financeira', '--ticket', '3.500', '--cobranca', 'monthly', '--prioridade', '1'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('upsert_crm_deal').body.p;
    assert.strictEqual(p.ticket_cents, 350000);
    assert.strictEqual(p.priority, 1);
    const sem = await a2a(['crm', 'negocio', 'upsert', '--titulo', 'x'], { url, home });
    assert.strictEqual(sem.code, 2);
  });

  test('reaisParaCentavos aceita formatos brasileiros', () => {
    assert.strictEqual(reaisParaCentavos('15.000'), 1500000);
    assert.strictEqual(reaisParaCentavos('15000,50'), 1500050);
  });
});
