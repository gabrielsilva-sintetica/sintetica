import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { a2a } from './helpers.mjs';

describe('Edwin pelo CLI (e2e contra o servidor falso)', () => {
  let mock;
  let url;
  let home;
  before(async () => {
    mock = new MockSupabaseServer(9897);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-edwin-'));
    mock.calls.length = 0;
  });
  const ultimo = (func) => mock.calls.filter((c) => c.func === func).at(-1);
  const ID = '6a790f08-8b41-44e4-9110-68cf9a914f09';

  test('entregar lê o arquivo e manda transcrição, link, resumo e o bot como autor', async () => {
    const arq = path.join(home, 't.md');
    fs.writeFileSync(arq, '## Transcrição\n00:00 Gabriel: oi');
    const r = await a2a(['edwin', 'entregar', ID, '--arquivo', arq, '--link', 'https://docs/x', '--resumo', 'curto'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('edwin_deliver').body.p;
    assert.strictEqual(p.id, ID);
    assert.match(p.transcript_md, /Gabriel: oi/);
    assert.strictEqual(p.transcript_url, 'https://docs/x');
    assert.strictEqual(p.summary_md, 'curto');
    assert.ok(p.by);
  });

  test('etapa grava edwin_step; entregar sem transcrição é erro de uso', async () => {
    const r = await a2a(['edwin', 'etapa', ID, '--etapa', 'transcrevendo', '--status', 'transcrevendo'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual({ ...ultimo('edwin_step').body.p, by: undefined }, { id: ID, step: 'transcrevendo', status: 'transcrevendo', by: undefined });
    const e = await a2a(['edwin', 'entregar', ID], { url, home });
    assert.notStrictEqual(e.code, 0);
  });

  test('ver e listar chamam edwin_get e edwin_list', async () => {
    assert.strictEqual((await a2a(['edwin', 'ver', ID], { url, home })).code, 0);
    assert.strictEqual(ultimo('edwin_get').body.p.id, ID);
    assert.strictEqual((await a2a(['edwin', 'listar', '--status', 'no_diretor'], { url, home })).code, 0);
    assert.strictEqual(ultimo('edwin_list').body.p.status, 'no_diretor');
  });
});
