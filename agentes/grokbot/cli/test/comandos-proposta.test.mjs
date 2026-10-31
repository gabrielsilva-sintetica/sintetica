import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { a2a } from './helpers.mjs';
import { problemasDoConteudo } from '../src/comandos-proposta.js';

describe('Proposta do CRM pelo CLI (e2e contra o servidor falso)', () => {
  let mock;
  let url;
  let home;
  before(async () => {
    mock = new MockSupabaseServer(9898);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-proposta-'));
    mock.calls.length = 0;
  });
  const ultimo = (func) => mock.calls.filter((c) => c.func === func).at(-1);
  const ID = '5d0b6c8e-1b2a-4c3d-9e8f-0a1b2c3d4e5f';
  const CONTEUDO = { titulo: 'Agente de WhatsApp', frentes: [{ nome: 'Agente', itens: ['responde 24 h'] }], precos: [{ item: 'Mensalidade', cobre: 'operação', valor: '~~R$ 1.000/mês~~' }] };

  test('entregar lê o arquivo, valida e manda conteúdo, resumo e o bot como autor', async () => {
    const arq = path.join(home, 'conteudo.json');
    fs.writeFileSync(arq, JSON.stringify(CONTEUDO));
    const r = await a2a(['proposta', 'entregar', ID, '--arquivo', arq, '--resumo', 'duas frentes; valor estimado'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('deliver_crm_proposal_content').body.p;
    assert.strictEqual(p.id, ID);
    assert.deepStrictEqual(p.content, CONTEUDO);
    assert.strictEqual(p.summary, 'duas frentes; valor estimado');
    assert.ok(p.by);
  });

  test('entregar recusa JSON inválido e formato errado dizendo o que corrigir (sem chamar o banco)', async () => {
    const ruim = path.join(home, 'ruim.json');
    fs.writeFileSync(ruim, 'Aqui está o JSON: {"titulo": "x"}');
    const a = await a2a(['proposta', 'entregar', ID, '--arquivo', ruim], { url, home });
    assert.notStrictEqual(a.code, 0);
    assert.match(a.err + a.out, /JSON válido/);
    const b = await a2a(['proposta', 'entregar', ID, '--json', '{"titulo":"x","frentes":"texto"}'], { url, home });
    assert.notStrictEqual(b.code, 0);
    assert.match(b.err + b.out, /frentes/);
    assert.strictEqual(mock.calls.filter((c) => c.func === 'deliver_crm_proposal_content').length, 0);
  });

  test('etapa grava step_crm_proposal_version; ver chama get_crm_proposal_version', async () => {
    const r = await a2a(['proposta', 'etapa', ID, '--etapa', 'redigindo', '--status', 'erro', '--nota', 'sem acesso'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('step_crm_proposal_version').body.p;
    assert.deepStrictEqual({ ...p, by: undefined }, { id: ID, step: 'redigindo', status: 'error', note: 'sem acesso', by: undefined });
    assert.strictEqual((await a2a(['proposta', 'ver', ID], { url, home })).code, 0);
    assert.strictEqual(ultimo('get_crm_proposal_version').body.p.id, ID);
  });

  test('problemasDoConteudo pega o que os Workers erram com mais frequência', () => {
    assert.deepStrictEqual(problemasDoConteudo(CONTEUDO), []);
    assert.ok(problemasDoConteudo([]).length);
    assert.ok(problemasDoConteudo({ titulo: 'x', frentes: [{ nome: 'a', itens: 'b' }], precos: [] }).some((e) => /itens/.test(e)));
    assert.ok(problemasDoConteudo({ ...CONTEUDO, problema: 'texto solto' }).some((e) => /problema/.test(e)));
  });
});
