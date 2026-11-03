import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { a2a } from './helpers.mjs';
import { normalizarLinkDoChat } from '../src/comandos-worker-link.js';

describe('Links de Workers e VMs do Colab ligados ao registro de tarefas', () => {
  let mock; let url; let home;
  before(async () => { mock = new MockSupabaseServer(9897); url = await mock.start(); });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-wlink-'));
    mock.calls.length = 0; mock.registros.length = 0; mock.colabJobs.length = 0;
    mock.registros.push({ id: 'reg-t', projeto: 'painel-a2a', titulo: 'tarefa de teste', estado: 'em_andamento', worker_links: [] });
  });
  const env = () => ({ url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-bot-1' } });

  test('normaliza o link e recusa credencial', () => {
    assert.strictEqual(normalizarLinkDoChat('https://chat.deepseek.com/a/chat/s/abc/#x'), 'https://chat.deepseek.com/a/chat/s/abc');
    assert.throws(() => normalizarLinkDoChat('https://u:p@x.com/c'), /usuário e senha/);
    assert.throws(() => normalizarLinkDoChat('https://x.com/c?token=abc'), /credencial/);
    assert.throws(() => normalizarLinkDoChat('ftp://x.com'), /http/);
    assert.throws(() => normalizarLinkDoChat(undefined), /--url/);
  });

  test('worker link grava no agente (external_ref) e em worker_links; repetir não duplica', async () => {
    const args = ['worker', 'link', 'reg-t', '--tipo', 'deepseek_web', '--nome', 'DeepSeek roteiro', '--url', 'https://chat.deepseek.com/a/chat/s/1', '--host', 'grok-1', '--conta', 'deepseek-1'];
    const r = await a2a(args, env());
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.acao, 'created');
    const up = mock.calls.filter(c => c.func === 'upsert_worker').at(-1).body.p;
    assert.strictEqual(up.tab_url, 'https://chat.deepseek.com/a/chat/s/1');
    assert.strictEqual(up.commander, 'grok-bot-1');
    const r2 = await a2a(args.concat(['--nome', 'DeepSeek roteiro v2']), env());
    assert.strictEqual(r2.json.acao, 'updated');
    await a2a(['worker', 'link', 'reg-t', '--tipo', 'chatgpt_web', '--nome', 'GPT peça', '--url', 'https://chatgpt.com/c/2'], env());
    assert.strictEqual(mock.registros[0].worker_links.length, 2);
    assert.strictEqual(mock.registros[0].worker_links[0].titulo, 'DeepSeek roteiro v2');
    assert.strictEqual(mock.registros[0].worker_links[0].maquina, 'grok-1');
  });

  test('worker abrir devolve os links salvos e filtra por tipo; registro inexistente dá erro claro', async () => {
    await a2a(['worker', 'link', 'reg-t', '--tipo', 'grok_web', '--nome', 'g', '--url', 'https://grok.com/chat/1'], env());
    await a2a(['worker', 'link', 'reg-t', '--tipo', 'gemini_web', '--nome', 'm', '--url', 'https://gemini.google.com/app/1'], env());
    const r = await a2a(['worker', 'abrir', 'reg-t', '--tipo', 'grok_web'], env());
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(r.json.links.map(l => l.url), ['https://grok.com/chat/1']);
    const ruim = await a2a(['worker', 'abrir', 'nao-existe'], env());
    assert.strictEqual(ruim.code, 2);
    assert.match(ruim.err, /Não achei o registro/);
  });

  test('colab job upsert --registro liga a VM à tarefa; worker listar traz o job vivo', async () => {
    const r = await a2a(['colab', 'job', 'upsert', 'sessao-teste', '--estado', 'running', '--registro', 'reg-t'], env());
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.vinculo, 'colab_job_id');
    assert.strictEqual(mock.registros[0].colab_job_id, mock.colabJobs[0].id);
    const l = await a2a(['worker', 'listar', '--estado', 'em_andamento'], env());
    assert.strictEqual(l.json.items[0].colab.session_name, 'sessao-teste');
    assert.strictEqual(l.json.vms_vivas, 1);
    assert.strictEqual(l.code, 0, l.err);
  });

  test('--substitui troca o link antigo pelo novo no mesmo chat', async () => {
    const base = ['worker', 'link', 'reg-t', '--tipo', 'grok_web', '--nome', 'g'];
    await a2a([...base, '--url', 'https://grok.com/chat/novo'], env());
    const r = await a2a([...base, '--url', 'https://grok.com/chat/abc', '--substitui', 'https://grok.com/chat/novo'], env());
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.acao, 'updated');
    assert.deepStrictEqual(mock.registros[0].worker_links.map(l => l.url), ['https://grok.com/chat/abc']);
  });

  test('andamento gravar cria o registro, estado muda e listar devolve', async () => {
    const g = await a2a(['andamento', 'gravar', 'reg-novo', '--titulo', 'T', '--projeto', 'painel-a2a', '--maquina', 'grok-1', '--ultimo-ponto', 'passo 2'], env());
    assert.strictEqual(g.code, 0, g.err);
    assert.strictEqual(g.json.criado, true);
    const e = await a2a(['andamento', 'estado', 'reg-novo', '--estado', 'parada'], env());
    assert.strictEqual(e.json.estado, 'parada');
    const l = await a2a(['andamento', 'listar', '--estado', 'parada'], env());
    assert.deepStrictEqual(l.json.items.map(i => i.id), ['reg-novo']);
  });

  test('link com credencial é recusado antes de ir à rede', async () => {
    const r = await a2a(['worker', 'link', 'reg-t', '--tipo', 'grok_web', '--nome', 'g', '--url', 'https://grok.com/c/1?access_token=x'], env());
    assert.strictEqual(r.code, 2);
    assert.strictEqual(mock.calls.length, 0);
  });
});
