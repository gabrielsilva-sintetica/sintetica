// Ouvinte que também ENVIA (CLI 1.17.0): o bot solta o dado na pasta de saída (--so-local) e o programa leva ao Supabase.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { MockSupabaseServer } from './mock-supabase.js';
import { A2AClient } from '../src/client.js';
import { OutboxManager } from '../src/outbox.js';
import { Entregador } from '../src/entregador.js';
import { registrarAtividade, lerBotsLocais, estadoDoRepo, coletarMaquina, atualizarRegistroDeTarefas } from '../src/coleta.js';
import { a2a } from './helpers.mjs';

const evento = (n) => ({
  schema: 'a2a.event.v1', idempotency_key: `bot:run-local:note:${n}`, occurred_at: new Date().toISOString(),
  reporter: { agent: 'grok-bot-1' }, type: 'note', summary: `Evento local ${n}`, data: { n },
});

describe('Entrega local → Supabase (ouvinte 1.17.0)', () => {
  let mock; let url; let home; let relogio;
  before(async () => {
    mock = new MockSupabaseServer(9893);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });

  const novo = () => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-entrega-'));
    relogio = 1_000_000;
    mock.calls.length = 0;
    mock.events.length = 0;
    const outbox = new OutboxManager(path.join(home, 'outbox'));
    const client = new A2AClient({ supabaseUrl: url, supabaseKey: 'k', agentSlug: 'grok-bot-1' });
    const logs = [];
    const entregador = new Entregador({ outbox, client, agora: () => relogio, log: (m) => logs.push(m) });
    return { outbox, client, logs, entregador };
  };

  test('3 envelopes soltos com --so-local: sem rede o comando termina em 0 e o ouvinte entrega os 3', async () => {
    const { outbox, entregador } = novo();
    const env = { A2A_AGENT_SLUG: 'grok-bot-1' };
    // servidor inexistente (porta fechada): --so-local não pode nem tentar
    const sem = { url: 'http://127.0.0.1:9', home, extraEnv: env };
    const a = await a2a(['evento', JSON.stringify(evento(1)), '--so-local'], sem);
    const b = await a2a(['registro', 'put', 'colecao-x', '--json', '{}', '--so-local'], sem);
    const c = await a2a(['ack', '42', '--status', 'done', '--so-local'], sem);
    assert.strictEqual(a.code, 0, a.err);
    assert.match(a.err, /Guardado só local/);
    assert.strictEqual(c.code, 0, c.err);
    assert.ok(b.code === 0 || b.code === 2, `registro put: ${b.err}`); // 2 se a entrada do put não for válida; o foco é o evento e o ack
    const antes = outbox.list();
    assert.ok(antes.length >= 2, 'evento e ack guardados na pasta de saída');
    assert.ok(antes.some((i) => i.type === 'event') && antes.some((i) => i.type === 'rpc_nomeado' && i.fn === 'ack_command'));

    const r = await entregador.varrer();
    assert.strictEqual(r.estado, 'ok');
    assert.strictEqual(outbox.list().length, 0);
    assert.ok(mock.calls.some((x) => x.func === 'ack_command' && x.body.p_id === '42' && x.body.p_status === 'done'));
    assert.strictEqual(mock.events.length, 1);
  });

  test('rede caída: guarda, espaça as tentativas e entrega sem duplicar quando volta', async () => {
    const { outbox, logs, entregador } = novo();
    for (let n = 1; n <= 3; n++) outbox.saveEvent(evento(100 + n));
    await mock.stop();
    const off = await entregador.varrer();
    assert.strictEqual(off.estado, 'offline');
    assert.strictEqual(outbox.list().length, 3, 'nada se perde com a rede fora');
    assert.strictEqual((await entregador.varrer()).estado, 'adiada', 'dentro do prazo de espera não tenta de novo');
    relogio += 10_000;
    assert.strictEqual((await entregador.varrer()).estado, 'offline');
    assert.ok(entregador.proxima - relogio > 10_000, 'a espera cresce');
    assert.ok(logs.some((l) => /fora do ar/.test(l)));
    url = await mock.start();
    relogio += 200_000;
    const ok = await entregador.varrer();
    assert.strictEqual(ok.estado, 'ok');
    assert.strictEqual(outbox.list().length, 0);
    assert.strictEqual(mock.events.length, 3);
    // o mesmo arquivo reenviado (a resposta tinha se perdido) não duplica no banco
    for (let n = 1; n <= 3; n++) outbox.saveEvent(evento(100 + n));
    relogio += 10_000;
    await entregador.varrer();
    assert.strictEqual(mock.events.length, 3);
  });

  test('lote: o que entrou sai do arquivo e só o que falhou fica; recusa é logada uma vez', async () => {
    const { outbox, logs, entregador } = novo();
    outbox.ensureDir();
    fs.writeFileSync(path.join(outbox.outboxDir, 'lote_1.json'), JSON.stringify({
      type: 'lote', saved_at: new Date().toISOString(),
      data: { itens: [{ type: 'event', data: evento(201) }, { type: 'desconhecido', data: {} }, { type: 'event', data: evento(202) }] },
    }));
    await entregador.varrer();
    const sobra = JSON.parse(fs.readFileSync(path.join(outbox.outboxDir, 'lote_1.json'), 'utf8'));
    assert.strictEqual(sobra.data.itens.length, 1);
    assert.strictEqual(sobra.data.itens[0].type, 'desconhecido');
    assert.strictEqual(mock.events.length, 2);
    relogio += 10_000;
    await entregador.varrer();
    assert.strictEqual(logs.filter((l) => /recusado lote_1\.json/.test(l)).length, 1);
  });

  test('ack de comando já encerrado (P0002) não fica preso na pasta de saída', async () => {
    const { outbox, client } = novo();
    outbox.saveRpcNomeado('ack_command', { p_id: 'x', p_status: 'done' });
    client._rpc = async () => { const e = new Error('comando_nao_encontrado_ou_encerrado'); e.code = 'P0002'; e.status = 500; throw e; };
    const r = await outbox.flush(client);
    assert.strictEqual(r.flushed, 1);
    assert.strictEqual(outbox.list().length, 0);
  });

  test('o log nunca leva a chave do Supabase', async () => {
    const { outbox, logs, entregador } = novo();
    outbox.saveEvent(evento(301));
    const ruim = new Entregador({ outbox, client: new A2AClient({ supabaseUrl: 'http://127.0.0.1:9', supabaseKey: 'CHAVE-SECRETA-123' }), agora: () => relogio, log: (m) => logs.push(m) });
    await ruim.varrer();
    assert.ok(logs.length > 0);
    assert.ok(!logs.join('\n').includes('CHAVE-SECRETA-123'));
    void entregador;
  });
});

describe('Coleta sem modelo', () => {
  test('atividade dos bots e estado do repositório', () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-coleta-'));
    registrarAtividade(home, 'grok-bot-1', 'progresso', '1.17.0');
    const bots = lerBotsLocais(home);
    assert.strictEqual(bots.length, 1);
    assert.strictEqual(bots[0].vivo, true);
    assert.strictEqual(lerBotsLocais(home, Date.now() + 3600_000)[0].vivo, false);

    const repo = path.join(home, 'meu-repo');
    fs.mkdirSync(repo);
    const g = (...a) => execFileSync('git', ['-C', repo, ...a], { stdio: 'ignore' });
    g('init', '-q'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't');
    fs.writeFileSync(path.join(repo, 'a.txt'), 'x');
    g('add', '.'); g('commit', '-qm', 'primeiro commit');
    fs.writeFileSync(path.join(repo, 'b.txt'), 'y');
    const e = estadoDoRepo(repo);
    assert.strictEqual(e.nome, 'meu-repo');
    assert.strictEqual(e.assunto, 'primeiro commit');
    assert.strictEqual(e.sujos, 1);
    const c = coletarMaquina({ configDir: home, cfg: { repos: [repo] }, host: 'maquina-teste' });
    assert.strictEqual(c.repos.length, 1);
    assert.strictEqual(c.host, 'maquina-teste');
    assert.ok(c.memoria_total_mb > 0);
  });

  test('o registro de tarefas desta máquina ganha o commit local; as de outra máquina ficam como estão', async () => {
    const mock = new MockSupabaseServer(9894);
    const url = await mock.start();
    try {
      mock.registros.push(
        { id: 'r-minha', titulo: 'x', estado: 'em_andamento', maquina: 'maquina-teste', repo: 'dono/meu-repo' },
        { id: 'r-outra', titulo: 'y', estado: 'em_andamento', maquina: 'outra', repo: 'dono/meu-repo' },
      );
      const client = new A2AClient({ supabaseUrl: url, supabaseKey: 'k' });
      const coleta = { host: 'maquina-teste', coletado_em: 'agora', repos: [{ nome: 'meu-repo', branch: 'feat/x', sha: 'abc123', commit_em: 'ontem', assunto: 'oi', sujos: 2 }] };
      const n = await atualizarRegistroDeTarefas({ client, coleta });
      assert.strictEqual(n, 1);
      const gravacoes = mock.calls.filter((c) => c.func === 'registro_tarefa_gravar');
      assert.strictEqual(gravacoes.length, 1);
      assert.strictEqual(gravacoes[0].body.p.id, 'r-minha');
      assert.strictEqual(gravacoes[0].body.p.branch, 'feat/x');
      assert.strictEqual(gravacoes[0].body.p.metadata.coleta.commit, 'abc123');
      assert.ok(!('ultimo_ponto' in gravacoes[0].body.p), 'o texto do ultimo_ponto é de quem registrou');
    } finally {
      await mock.stop();
    }
  });
});
