import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { executarDados } from '../src/comandos-dados.js';
import { a2a } from './helpers.mjs';


describe('Comandos de organização e dados (CLI e2e contra o servidor falso)', () => {
  let mock;
  let url;
  let home;

  before(async () => {
    mock = new MockSupabaseServer(9891);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-dados-'));
    mock.calls.length = 0;
  });

  const ultimo = (func) => mock.calls.filter(c => c.func === func).at(-1);

  test('projeto upsert monta {"p": ...} com os campos das flags e metadata em JSON', async () => {
    const r = await a2a(['projeto', 'upsert', 'meu-projeto', '--nome', 'Meu Projeto', '--tipo', 'product', '--status', 'paused', '--resumo', 'Resumo curto', '--metadata', '{"cor":"azul"}'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.action, 'created');
    assert.deepStrictEqual(ultimo('upsert_project').body, {
      p: { slug: 'meu-projeto', name: 'Meu Projeto', kind: 'product', status: 'paused', summary: 'Resumo curto', metadata: { cor: 'azul' } }
    });
    const de_novo = await a2a(['projeto', 'upsert', 'meu-projeto', '--status', 'active'], { url, home });
    assert.strictEqual(de_novo.json.action, 'updated');
  });

  test('entrada inválida vira erro claro em PT-BR com código 2 e nada vai à rede', async () => {
    const casos = [
      [['projeto', 'upsert', 'Slug Ruim'], /Slug inválido/],
      [['projeto', 'upsert', 'ok', '--status', 'feito'], /Status inválido para projeto/],
      [['projeto', 'upsert'], /Informe o slug/],
      [['demanda', 'upsert', '--projeto', 'meu-projeto'], /Informe --titulo/],
      [['demanda', 'upsert', '--titulo', 'x'], /Informe o projeto/],
      [['demanda', 'upsert', '--projeto', 'p', '--titulo', 'x', '--prioridade', '9'], /inteiro de 1 a 5/],
      [['tarefa', 'upsert', '--projeto', 'p', '--titulo', 'x', '--status', 'pronta'], /Status inválido para tarefa/],
      [['tarefa', 'upsert', '--projeto', 'p', '--titulo', 'x', '--progresso', '101'], /inteiro de 0 a 100/],
      [['tarefa', 'listar', '--limite', '500'], /inteiro de 1 a 200/],
      [['colecao', 'criar', 'Colecao Ruim'], /Slug inválido/],
      [['colecao', 'criar', 'ok', '--schema', '[1]'], /objeto JSON/],
      [['registro', 'gravar', 'notas'], /Informe os dados/],
      [['registro', 'gravar', 'notas', '--dados', '{quebrado'], /JSON válido/],
      [['registro', 'apagar', 'notas'], /--chave ou --id/],
      [['registro', 'consultar', 'notas', '--ordem', 'x'], /asc/],
      [['projeto', 'abracadabra'], /Uso: a2a projeto/]
    ];
    for (const [args, padrao] of casos) {
      const r = await a2a(args, { url, home });
      assert.strictEqual(r.code, 2, `${args.join(' ')} -> ${r.out}${r.err}`);
      assert.strictEqual(r.erroJson.error, 'entrada_invalida');
      assert.match(r.erroJson.message, padrao, args.join(' '));
    }
    assert.strictEqual(mock.calls.length, 0, 'nenhuma chamada de rede');
  });

  test('demanda upsert: projeto, título, prioridade e created_by do agente', async () => {
    await a2a(['projeto', 'upsert', 'meu-projeto'], { url, home });
    const r = await a2a(['demanda', 'upsert', '--projeto', 'meu-projeto', '--titulo', 'Demanda de Teste', '--conceito', 'infra', '--prioridade', '2', '--descricao', 'texto longo'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('upsert_demand').body.p, {
      project: 'meu-projeto', title: 'Demanda de Teste', concept: 'infra', priority: 2, description_md: 'texto longo', created_by: 'grok-bot-1'
    });
    assert.strictEqual(r.json.slug, 'demanda-de-teste');
  });

  test('tarefa upsert: tags em lista, aceite por arquivo, responsável, pai e demanda por slug', async () => {
    await a2a(['projeto', 'upsert', 'meu-projeto'], { url, home });
    const aceite = path.join(home, 'aceite.json');
    fs.writeFileSync(aceite, JSON.stringify([{ id: 'A1', verify: 'manual', expected: 'ok' }]));
    const r = await a2a(['tarefa', 'upsert', '--projeto', 'meu-projeto', '--titulo', 'Tarefa X', '--demanda', 'demanda-y', '--pai', 'tarefa-pai',
      '--tags', 'infra, urgente', '--status', 'running', '--responsavel', 'claude-code-a', '--progresso', '40', '--aceite', '@' + aceite, '--commit', 'abc1234', '--metadata', '{"a":1}'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('upsert_task').body.p, {
      project: 'meu-projeto', title: 'Tarefa X', demand: 'demanda-y', parent: 'tarefa-pai', tags: ['infra', 'urgente'], status: 'running',
      assignee: 'claude-code-a', progress: 40, acceptance: [{ id: 'A1', verify: 'manual', expected: 'ok' }], ref_commit: 'abc1234', metadata: { a: 1 }
    });
  });

  test('tarefa upsert aceita JSON completo por --json, --arquivo e --stdin; flags sobrescrevem', async () => {
    await a2a(['projeto', 'upsert', 'meu-projeto'], { url, home });
    await a2a(['tarefa', 'upsert', '--json', '{"project":"meu-projeto","title":"Via json","priority":1}'], { url, home });
    assert.deepStrictEqual(ultimo('upsert_task').body.p, { project: 'meu-projeto', title: 'Via json', priority: 1 });
    const arq = path.join(home, 't.json');
    fs.writeFileSync(arq, JSON.stringify({ project: 'meu-projeto', title: 'Via arquivo', status: 'ready' }));
    await a2a(['tarefa', 'upsert', '--arquivo', arq, '--status', 'blocked'], { url, home });
    assert.deepStrictEqual(ultimo('upsert_task').body.p, { project: 'meu-projeto', title: 'Via arquivo', status: 'blocked' });
    const r = await a2a(['tarefa', 'upsert', '--stdin'], { url, home, input: '{"project":"meu-projeto","title":"Via stdin"}' });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(ultimo('upsert_task').body.p.title, 'Via stdin');
    const vazio = await a2a(['tarefa', 'upsert', '--stdin'], { url, home, input: '' });
    assert.strictEqual(vazio.code, 2);
  });

  test('listagens convertem filtros (status em lista, limite, cursor) e --todos junta as páginas', async () => {
    await a2a(['tarefa', 'listar', '--projeto', 'meu-projeto', '--status', 'ready,running', '--responsavel', 'claude-code-a', '--tag', 'infra', '--q', 'tarefa', '--limite', '10', '--cursor', 'abc'], { url, home });
    assert.deepStrictEqual(ultimo('list_tasks').body.p, {
      limit: 10, cursor: 'abc', project: 'meu-projeto', status: ['ready', 'running'], assignee: 'claude-code-a', tag: 'infra', q: 'tarefa'
    });
    await a2a(['projeto', 'listar'], { url, home });
    assert.deepStrictEqual(ultimo('list_projects').body, { p: {} });

    // --todos: segue o next_cursor até acabar (cliente falso, sem rede)
    const paginas = [{ items: [{ n: 1 }, { n: 2 }], next_cursor: 'c1' }, { items: [{ n: 3 }], next_cursor: null }];
    const chamadas = [];
    const client = { listProjects: async (p) => { chamadas.push(p); return paginas[chamadas.length - 1]; } };
    const r = await executarDados('projeto', ['projeto', 'listar'], { todos: true }, { client, config: { agentSlug: 'x' }, outbox: null });
    assert.deepStrictEqual(r.saida.items, [{ n: 1 }, { n: 2 }, { n: 3 }]);
    assert.strictEqual(r.saida.total, 3);
    assert.strictEqual(r.saida.truncated, false);
    assert.deepStrictEqual(chamadas.map(c => [c.limit, c.cursor]), [[200, undefined], [200, 'c1']]);
  });

  test('colecao criar: slug, título, schema em arquivo e projeto', async () => {
    const sch = path.join(home, 'schema.json');
    fs.writeFileSync(sch, JSON.stringify({ type: 'object', required: ['texto'], properties: { texto: { type: 'string' } } }));
    const r = await a2a(['colecao', 'criar', 'notas-de-teste', '--titulo', 'Notas', '--descricao', 'coleção de teste', '--schema', '@' + sch, '--projeto', 'meu-projeto'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('upsert_collection').body.p, {
      title: 'Notas', description: 'coleção de teste', json_schema: { type: 'object', required: ['texto'], properties: { texto: { type: 'string' } } },
      project: 'meu-projeto', slug: 'notas-de-teste', created_by: 'grok-bot-1'
    });
    const lista = await a2a(['colecao', 'listar'], { url, home });
    assert.strictEqual(lista.json.items.length >= 1, true);
  });

  test('registro gravar: um registro por flags; booleanas não engolem o argumento seguinte', async () => {
    await a2a(['colecao', 'criar', 'notas-de-teste'], { url, home });
    const r = await a2a(['registro', 'gravar', '--mesclar', 'notas-de-teste', '--chave', 'k1', '--dados', '{"texto":"oi"}', '--tags', 'a,b', '--criar-colecao'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('put_records').body.p, {
      collection: 'notas-de-teste', created_by: 'grok-bot-1', records: [{ data: { texto: 'oi' }, key: 'k1', tags: ['a', 'b'] }], merge: true, auto_create: true
    });
    assert.strictEqual(r.json.created, 1);
  });

  test('registro gravar: lote por stdin (array), por arquivo ({records}) e JSON solto como data', async () => {
    await a2a(['colecao', 'criar', 'notas-de-teste'], { url, home });
    const lote = [{ key: 'a', data: { n: 1 } }, { key: 'b', data: { n: 2 }, tags: ['x'] }];
    const r = await a2a(['registro', 'gravar', 'notas-de-teste', '--stdin'], { url, home, input: JSON.stringify(lote) });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.accepted, 2);
    assert.deepStrictEqual(ultimo('put_records').body.p.records, lote);

    const arq = path.join(home, 'lote.json');
    fs.writeFileSync(arq, JSON.stringify({ records: lote, merge: true }));
    await a2a(['registro', 'gravar', 'notas-de-teste', '--arquivo', arq], { url, home });
    assert.deepStrictEqual(ultimo('put_records').body.p, { collection: 'notas-de-teste', created_by: 'grok-bot-1', records: lote, merge: true });

    await a2a(['registro', 'gravar', 'notas-de-teste', '--chave', 'solto', '--stdin'], { url, home, input: '{"texto":"é o data"}' });
    assert.deepStrictEqual(ultimo('put_records').body.p.records, [{ data: { texto: 'é o data' }, key: 'solto' }]);

    const grande = await a2a(['registro', 'gravar', 'notas-de-teste', '--stdin'], { url, home, input: JSON.stringify(Array.from({ length: 201 }, (_, i) => ({ key: 'k' + i, data: {} }))) });
    assert.strictEqual(grande.code, 2);
    assert.match(grande.erroJson.message, /máximo é 200/);
    const semData = await a2a(['registro', 'gravar', 'notas-de-teste', '--stdin'], { url, home, input: '[{"key":"x"}]' });
    assert.strictEqual(semData.code, 2);
    assert.match(semData.erroJson.message, /Registro 0 inválido/);
  });

  test('registro consultar e apagar mapeiam as flags', async () => {
    await a2a(['colecao', 'criar', 'notas-de-teste'], { url, home });
    await a2a(['registro', 'gravar', 'notas-de-teste', '--chave', 'k1', '--dados', '{"a":1}', '--tags', 'x'], { url, home });
    const c = await a2a(['registro', 'consultar', 'notas-de-teste', '--chave', 'k1', '--tag', 'x', '--contem', '{"a":1}', '--ordem', 'desc', '--apagados', '--limite', '5'], { url, home });
    assert.strictEqual(c.code, 0, c.err);
    assert.deepStrictEqual(ultimo('query_records').body.p, { collection: 'notas-de-teste', key: 'k1', tags: ['x'], contains: { a: 1 }, order: 'desc', include_deleted: true, limit: 5 });
    assert.strictEqual(c.json.items.length, 1);
    const d = await a2a(['registro', 'apagar', 'notas-de-teste', '--chave', 'k1'], { url, home });
    assert.strictEqual(d.json.action, 'deleted');
    assert.deepStrictEqual(ultimo('delete_record').body.p, { collection: 'notas-de-teste', key: 'k1' });
    const d2 = await a2a(['registro', 'apagar', 'notas-de-teste', '--chave', 'nao-existe'], { url, home });
    assert.strictEqual(d2.code, 1);
    assert.match(d2.erroJson.message, /registro_nao_encontrado/);
    assert.ok(!fs.existsSync(path.join(home, 'outbox')), 'erro de regra não entra na fila');
  });

  test('erro de regra do banco aparece com o código e a mensagem em PT-BR, sem ir para a fila', async () => {
    const r = await a2a(['tarefa', 'upsert', '--projeto', 'projeto-que-nao-existe', '--titulo', 'x'], { url, home });
    assert.strictEqual(r.code, 1);
    assert.match(r.erroJson.message, /projeto_nao_encontrado/);
    assert.strictEqual(r.erroJson.status, 404);
    assert.ok(!fs.existsSync(path.join(home, 'outbox')));
  });

  test('schema nova-migration cria o arquivo (script do repositório) e --simular não escreve nada', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-mig-'));
    const r = await a2a(['schema', 'nova-migration', 'tabela de relatorios', '--dir', dir], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.match(path.basename(r.json.arquivo), /^\d{14}_tabela_de_relatorios\.sql$/);
    assert.ok(fs.existsSync(r.json.arquivo));
    const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-mig-'));
    const s = await a2a(['schema', 'nova-migration', 'x', '--simular', '--aplicar', '--dir', dir2], { url, home });
    assert.strictEqual(s.code, 0, s.err);
    assert.strictEqual(fs.readdirSync(dir2).length, 0);
    assert.ok(s.json.comandos.some(c => c.includes('db push')));
    const sem = await a2a(['schema', 'nova-migration'], { url, home });
    assert.strictEqual(sem.code, 2);
  });
});

describe('Fila local para escritas de uso rápido (Supabase fora do ar)', () => {
  test('escrita offline vai para a fila (código 3) e "fila reenviar" entrega sem duplicar', async () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-fila-'));
    const foraDoAr = 'http://127.0.0.1:9895';   // nada escuta aqui
    const q1 = await a2a(['projeto', 'upsert', 'projeto-offline', '--nome', 'Offline'], { url: foraDoAr, home });
    assert.strictEqual(q1.code, 3, q1.out + q1.err);
    assert.strictEqual(q1.json?.status ?? JSON.parse(q1.err).status, 'queued');
    const q2 = await a2a(['registro', 'gravar', 'notas-offline', '--chave', 'k1', '--dados', '{"a":1}', '--criar-colecao'], { url: foraDoAr, home });
    assert.strictEqual(q2.code, 3);
    // repetir a mesma escrita não cria outro arquivo (nome pelo hash do conteúdo)
    await a2a(['projeto', 'upsert', 'projeto-offline', '--nome', 'Offline'], { url: foraDoAr, home });
    const ver = await a2a(['fila', 'ver'], { url: foraDoAr, home });
    assert.strictEqual(ver.json.total, 2);
    assert.deepStrictEqual(ver.json.items.map(i => i.fn).sort(), ['put_records', 'upsert_project']);

    const mock = new MockSupabaseServer(9895);
    const url = await mock.start();
    try {
      const flush = await a2a(['fila', 'reenviar'], { url, home });
      assert.strictEqual(flush.code, 0, flush.err);
      assert.strictEqual(flush.json.flushed, 2);
      assert.strictEqual(flush.json.remaining, 0);
      assert.ok(mock.projects.has('projeto-offline'));
      assert.strictEqual([...mock.records.keys()].filter(k => k.startsWith('notas-offline::')).length, 1);
    } finally {
      await mock.stop();
    }
  });
});

describe('Colab via Grok: a2a colab job upsert / listar', () => {
  let mock;
  let url;
  let home;

  before(async () => {
    mock = new MockSupabaseServer(9893);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-colab-'));
    mock.calls.length = 0;
    mock.colabJobs.length = 0;
  });

  const ultimo = (func) => mock.calls.filter(c => c.func === func).at(-1);

  test('upsert monta {"p": ...} com a sessão posicional e as flags em inglês no corpo', async () => {
    const r = await a2a(['colab', 'job', 'upsert', 'treino-lora-01', '--estado', 'running', '--runtime', 'gpu-t4', '--inicio', '2026-10-28T14:00:00Z',
      '--cu', '1.5', '--artefatos', 'drive:abc,drive:def', '--log', 'docs/logs/colab/treino.md', '--projeto', 'painel-a2a', '--packet', 'PKT-20261028-001',
      '--pedido-por', 'claude-code-a', '--metadata', '{"origem":"logs/colab"}'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.action, 'created');
    assert.deepStrictEqual(ultimo('upsert_colab_job').body, {
      p: {
        session_name: 'treino-lora-01', state: 'running', runtime: 'gpu-t4', started_at: '2026-10-28T14:00:00Z', cu_used: 1.5,
        artifacts: ['drive:abc', 'drive:def'], repo_log_path: 'docs/logs/colab/treino.md', project: 'painel-a2a', packet_code: 'PKT-20261028-001',
        requested_by: 'claude-code-a', metadata: { origem: 'logs/colab' }
      }
    });
    // a cada ciclo o Grok reenvia: a mesma sessão atualiza o job
    const de_novo = await a2a(['colab', 'job', 'upsert', 'treino-lora-01', '--estado', 'succeeded', '--fim', '2026-10-28T15:30:00Z'], { url, home });
    assert.strictEqual(de_novo.code, 0, de_novo.err);
    assert.strictEqual(de_novo.json.action, 'updated');
    assert.strictEqual(de_novo.json.state, 'succeeded');
    assert.strictEqual(mock.colabJobs.length, 1);
  });

  test('aceita --json, --arquivo e --stdin como os outros comandos de dados', async () => {
    await a2a(['colab', 'job', 'upsert', '--json', '{"session_name":"via-json","state":"queued"}'], { url, home });
    assert.deepStrictEqual(ultimo('upsert_colab_job').body.p, { session_name: 'via-json', state: 'queued' });
    const arq = path.join(home, 'job.json');
    fs.writeFileSync(arq, JSON.stringify({ session_name: 'via-arquivo', state: 'running' }));
    await a2a(['colab', 'job', 'upsert', '--arquivo', arq, '--estado', 'failed'], { url, home });
    assert.deepStrictEqual(ultimo('upsert_colab_job').body.p, { session_name: 'via-arquivo', state: 'failed' });
    const r = await a2a(['colab', 'job', 'upsert', '--stdin'], { url, home, input: '{"session_name":"via-stdin","state":"succeeded","cu_used":2}' });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(ultimo('upsert_colab_job').body.p.session_name, 'via-stdin');
    assert.strictEqual(mock.colabJobs.length, 3);
  });

  test('listar filtra por estado, sessão e projeto e devolve os mais recentes primeiro', async () => {
    await a2a(['colab', 'job', 'upsert', 'a-um', '--estado', 'running'], { url, home });
    await a2a(['colab', 'job', 'upsert', 'b-dois', '--estado', 'failed'], { url, home });
    const todos = await a2a(['colab', 'job', 'listar'], { url, home });
    assert.strictEqual(todos.code, 0, todos.err);
    assert.deepStrictEqual(todos.json.items.map(j => j.session_name), ['b-dois', 'a-um']);
    assert.deepStrictEqual(ultimo('list_colab_jobs').body, { p: {} });
    const so = await a2a(['colab', 'job', 'listar', '--estado', 'running,queued', '--sessao', 'a-um', '--desde', '2026-10-28T00:00:00Z', '--projeto', 'painel-a2a', '--limite', '5'], { url, home });
    assert.strictEqual(so.code, 0, so.err);
    assert.deepStrictEqual(ultimo('list_colab_jobs').body.p, { limit: 5, project: 'painel-a2a', state: ['running', 'queued'], session_name: 'a-um', since: '2026-10-28T00:00:00Z' });
  });

  test('entrada inválida vira erro claro (código 2) e nada vai à rede', async () => {
    const casos = [
      [['colab', 'job', 'upsert'], /Informe a sessão do Colab/],
      [['colab', 'job', 'upsert', 'x', '--estado', 'explodiu'], /Status inválido para job do Colab/],
      [['colab', 'job', 'upsert', 'x', '--cu', '-3'], /número maior ou igual a zero/],
      [['colab', 'job', 'upsert', 'x', '--metadata', '[1]'], /objeto JSON/],
      [['colab', 'abracadabra'], /Uso: a2a colab job/],
      [['colab', 'job', 'sumir'], /Uso: a2a colab job/]
    ];
    for (const [args, padrao] of casos) {
      const r = await a2a(args, { url, home });
      assert.strictEqual(r.code, 2, `${args.join(' ')} -> ${r.out}${r.err}`);
      assert.strictEqual(r.erroJson.error, 'entrada_invalida');
      assert.match(r.erroJson.message, padrao, args.join(' '));
    }
    assert.strictEqual(mock.calls.length, 0, 'nenhuma chamada de rede');
  });

  test('o banco recusa estado inválido mesmo se o CLI deixasse passar (o erro do servidor chega ao agente)', async () => {
    const r = await a2a(['colab', 'job', 'upsert', '--json', '{"session_name":"x","state":"explodiu"}'], { url, home });
    assert.notStrictEqual(r.code, 0);
  });
});

describe('Sem regra de aceite na CLI do Grok', () => {
  let mock;
  let url;
  let home;

  before(async () => {
    mock = new MockSupabaseServer(9894);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-aceite-'));
    mock.calls.length = 0;
  });
  const ultimo = (func) => mock.calls.filter(c => c.func === func).at(-1);

  test('tarefa upsert: aceite em texto livre, em lista de qualquer forma ou ausente vale', async () => {
    await a2a(['projeto', 'upsert', 'meu-projeto'], { url, home });
    const texto = await a2a(['tarefa', 'upsert', '--projeto', 'meu-projeto', '--titulo', 'T1', '--aceite', 'Pronto quando o Gabriel gostar'], { url, home });
    assert.strictEqual(texto.code, 0, texto.err);
    assert.strictEqual(ultimo('upsert_task').body.p.acceptance, 'Pronto quando o Gabriel gostar');
    const lista = await a2a(['tarefa', 'upsert', '--projeto', 'meu-projeto', '--titulo', 'T2', '--aceite', '["só uma frase", {"qualquer":"coisa"}]'], { url, home });
    assert.strictEqual(lista.code, 0, lista.err);
    assert.deepStrictEqual(ultimo('upsert_task').body.p.acceptance, ['só uma frase', { qualquer: 'coisa' }]);
    const vazio = await a2a(['tarefa', 'upsert', '--projeto', 'meu-projeto', '--titulo', 'T3', '--aceite', '[]'], { url, home });
    assert.strictEqual(vazio.code, 0, vazio.err);
    const sem = await a2a(['tarefa', 'upsert', '--projeto', 'meu-projeto', '--titulo', 'T4'], { url, home });
    assert.strictEqual(sem.code, 0, sem.err);
    assert.strictEqual('acceptance' in ultimo('upsert_task').body.p, false);
  });

  test('packet concluir sem --evidencia conclui (a evidência é opcional)', async () => {
    mock.packets.set('PKT-20261028-777', { status: 'claimed', body: { code: 'PKT-20261028-777' } });
    const r = await a2a(['packet', 'concluir', 'PKT-20261028-777'], { url, home });
    assert.strictEqual(r.code, 0, r.err + r.out);
    assert.deepStrictEqual(ultimo('complete_packet').body.p_evidence, {});
  });
});
