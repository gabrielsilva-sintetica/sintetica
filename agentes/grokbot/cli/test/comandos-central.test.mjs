import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { a2a } from './helpers.mjs';

describe('Central de Comando pelo CLI (e2e contra o servidor falso)', () => {
  let mock;
  let url;
  let home;
  before(async () => {
    mock = new MockSupabaseServer(9899);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-central-'));
    mock.calls.length = 0;
  });
  const ultimo = (func) => mock.calls.filter((c) => c.func === func).at(-1);

  test('amostrar chama central_amostrar com quem amostrou', async () => {
    const r = await a2a(['central', 'amostrar', '--por', 'grok-machine'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(ultimo('central_amostrar').body.p.por, 'grok-machine');
    assert.match(r.out, /amostras/);
  });

  test('ver --curto devolve só os números; --dias fora de 1 a 30 é erro de uso', async () => {
    const r = await a2a(['central', 'ver', '--dias', '14', '--curto'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(ultimo('central_resumo').body.p.dias, 14);
    const saida = JSON.parse(r.out);
    assert.strictEqual(saida.camadas.diretor, '1/2 online, 1 trabalhando');
    assert.strictEqual(saida.fila.na_fila, 1);
    const ruim = await a2a(['central', 'ver', '--dias', '99'], { url, home });
    assert.notStrictEqual(ruim.code, 0);
  });

  test('nota grava o pulso central-nota-do-dia, de --texto e de --arquivo', async () => {
    let r = await a2a(['central', 'nota', '--texto', 'Dia calmo; fila em dia.'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    let p = ultimo('central_pulso').body.p;
    assert.strictEqual(p.slug, 'central-nota-do-dia');
    assert.strictEqual(p.resumo, 'Dia calmo; fila em dia.');
    const arq = path.join(home, 'nota.md');
    fs.writeFileSync(arq, 'Nota do arquivo.\n');
    r = await a2a(['central', 'nota', '--arquivo', arq], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    p = ultimo('central_pulso').body.p;
    assert.strictEqual(p.resumo, 'Nota do arquivo.');
    r = await a2a(['central', 'nota'], { url, home });
    assert.notStrictEqual(r.code, 0);
  });

  test('pulso registra tarefa nova com erro e dados JSON; dados inválidos é erro de uso', async () => {
    const r = await a2a(['central', 'pulso', 'minha-tarefa', '--titulo', 'Minha tarefa', '--descricao', 'Faz algo', '--executor', 'grok_machine', '--intervalo', '30', '--erro', 'falhou', '--dados', '{"itens":3}'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('central_pulso').body.p;
    assert.deepStrictEqual([p.slug, p.executor, p.intervalo_min, p.erro, p.dados.itens], ['minha-tarefa', 'grok_machine', 30, 'falhou', 3]);
    const ruim = await a2a(['central', 'pulso', 'x', '--dados', '{quebrado'], { url, home });
    assert.notStrictEqual(ruim.code, 0);
  });
});
