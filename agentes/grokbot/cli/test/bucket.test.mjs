import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { StorageClient, validarBucket, validarCaminho, recusarSegredo, LIMITE_UPLOAD_BYTES } from '../src/storage.js';
import { a2a } from './helpers.mjs';

// O Storage é testado SÓ contra o servidor falso (nada de Supabase remoto).
describe('Storage: buckets e arquivos de agente (a2a bucket ...)', () => {
  let mock;
  let url;
  let home;

  before(async () => {
    mock = new MockSupabaseServer(9892);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-bucket-'));
    mock.storageCalls.length = 0;
  });

  test('bucket criar: privado por padrão, com limite de 50 MB; --publico avisa', async () => {
    const r = await a2a(['bucket', 'criar', 'evidencias-agentes'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.strictEqual(r.json.public, false);
    assert.strictEqual(r.json.file_size_limit, LIMITE_UPLOAD_BYTES);
    const b = mock.buckets.get('evidencias-agentes');
    assert.strictEqual(b.public, false);
    assert.strictEqual(b.file_size_limit, 52428800);

    const pub = await a2a(['bucket', 'criar', 'bucket-publico', '--publico', '--limite-mb', '5', '--tipos', 'text/plain,application/json'], { url, home });
    assert.strictEqual(pub.code, 0, pub.err);
    assert.match(pub.json.aviso, /PÚBLICO/);
    assert.strictEqual(mock.buckets.get('bucket-publico').public, true);
    assert.strictEqual(mock.buckets.get('bucket-publico').file_size_limit, 5 * 1048576);
    assert.deepStrictEqual(mock.buckets.get('bucket-publico').allowed_mime_types, ['text/plain', 'application/json']);
  });

  test('bucket criar de novo dá erro 409 com dica; nome inválido é recusado antes da rede', async () => {
    const dup = await a2a(['bucket', 'criar', 'evidencias-agentes'], { url, home });
    assert.strictEqual(dup.code, 1);
    assert.match(dup.erroJson.message, /409/);
    assert.match(dup.erroJson.message, /já existe/i);
    mock.storageCalls.length = 0;
    for (const nome of ['Evidencias', 'a', 'com espaco', '-comeca-com-hifen', 'acentuação']) {
      const r = await a2a(['bucket', 'criar', nome], { url, home });
      assert.strictEqual(r.code, 2, nome);
      assert.match(r.erroJson.message, /Nome de bucket inválido/);
    }
    assert.strictEqual(mock.storageCalls.length, 0);
  });

  test('bucket enviar -> listar -> baixar: o conteúdo volta idêntico', async () => {
    const arq = path.join(home, 'relatorio.md');
    const conteudo = '# Relatório\n\nTexto com acentuação e emoji sem emoji.\n';
    fs.writeFileSync(arq, conteudo);
    const env = await a2a(['bucket', 'enviar', 'evidencias-agentes', arq, '--destino', 'p2/relatorio.md'], { url, home });
    assert.strictEqual(env.code, 0, env.err);
    assert.strictEqual(env.json.path, 'p2/relatorio.md');
    assert.strictEqual(env.json.content_type, 'text/markdown');
    assert.strictEqual(env.json.bytes, Buffer.byteLength(conteudo));
    const chamada = mock.storageCalls.find(c => c.method === 'POST' && c.path.includes('/object/evidencias-agentes/'));
    assert.ok(chamada.headers['authorization'].startsWith('Bearer '), 'manda a chave no cabeçalho');
    assert.strictEqual(chamada.headers['x-upsert'], undefined);

    const lista = await a2a(['bucket', 'listar', 'evidencias-agentes', '--prefixo', 'p2/'], { url, home });
    assert.strictEqual(lista.code, 0, lista.err);
    assert.deepStrictEqual(lista.json.map(o => o.name), ['p2/relatorio.md']);

    const todos = await a2a(['bucket', 'listar'], { url, home });
    assert.ok(todos.json.some(b => b.name === 'evidencias-agentes' && b.public === false));

    const saida = path.join(home, 'baixado', 'copia.md');
    const bx = await a2a(['bucket', 'baixar', 'evidencias-agentes', 'p2/relatorio.md', '--saida', saida], { url, home });
    assert.strictEqual(bx.code, 0, bx.err);
    assert.strictEqual(fs.readFileSync(saida, 'utf8'), conteudo);
    const de_novo = await a2a(['bucket', 'baixar', 'evidencias-agentes', 'p2/relatorio.md', '--saida', saida], { url, home });
    assert.strictEqual(de_novo.code, 2);
    assert.match(de_novo.erroJson.message, /já existe/);
    const ok = await a2a(['bucket', 'baixar', 'evidencias-agentes', 'p2/relatorio.md', '--saida', saida, '--sobrescrever'], { url, home });
    assert.strictEqual(ok.code, 0, ok.err);
  });

  test('enviar o mesmo caminho de novo exige --sobrescrever (x-upsert)', async () => {
    const arq = path.join(home, 'log.txt');
    fs.writeFileSync(arq, 'v1');
    const a = await a2a(['bucket', 'enviar', 'evidencias-agentes', arq], { url, home });
    assert.strictEqual(a.code, 0, a.err);
    assert.strictEqual(a.json.path, 'log.txt');
    const b = await a2a(['bucket', 'enviar', 'evidencias-agentes', arq], { url, home });
    assert.strictEqual(b.code, 1);
    assert.match(b.erroJson.message, /--sobrescrever/);
    fs.writeFileSync(arq, 'v2');
    const c = await a2a(['bucket', 'enviar', 'evidencias-agentes', arq, '--sobrescrever'], { url, home });
    assert.strictEqual(c.code, 0, c.err);
    assert.strictEqual(mock.buckets.get('evidencias-agentes').objects.get('log.txt').body.toString(), 'v2');
  });

  test('o CLI recusa arquivo com cara de segredo, caminho ruim, arquivo inexistente e arquivo acima de 50 MB', async () => {
    const env = path.join(home, '.env');
    fs.writeFileSync(env, 'CHAVE=valor');
    const s1 = await a2a(['bucket', 'enviar', 'evidencias-agentes', env], { url, home });
    assert.strictEqual(s1.code, 2);
    assert.match(s1.erroJson.message, /parece conter segredo/);
    const pem = path.join(home, 'chave.pem');
    fs.writeFileSync(pem, 'x');
    assert.strictEqual((await a2a(['bucket', 'enviar', 'evidencias-agentes', pem], { url, home })).code, 2);

    const ok = path.join(home, 'a.txt');
    fs.writeFileSync(ok, 'x');
    for (const destino of ['../fora.txt', '/absoluto.txt', 'com espaco.txt', 'acentuação.txt', 'pasta/']) {
      const r = await a2a(['bucket', 'enviar', 'evidencias-agentes', ok, '--destino', destino], { url, home });
      assert.strictEqual(r.code, 2, destino);
      assert.match(r.erroJson.message, /Caminho no bucket inválido/);
    }
    const nada = await a2a(['bucket', 'enviar', 'evidencias-agentes', path.join(home, 'nao-existe.txt')], { url, home });
    assert.strictEqual(nada.code, 2);
    assert.match(nada.erroJson.message, /não encontrado/);

    const grande = path.join(home, 'grande.bin');
    fs.writeFileSync(grande, Buffer.alloc(LIMITE_UPLOAD_BYTES + 1));
    const g = await a2a(['bucket', 'enviar', 'evidencias-agentes', grande], { url, home });
    assert.strictEqual(g.code, 2);
    assert.match(g.erroJson.message, /Drive/);
    assert.ok(!mock.buckets.get('evidencias-agentes').objects.has('grande.bin'));
  });

  test('bucket inexistente e Storage fora do ar dão mensagens claras (fora do ar = código 3, sem fila de arquivo)', async () => {
    const arq = path.join(home, 'a.txt');
    fs.writeFileSync(arq, 'x');
    const r = await a2a(['bucket', 'enviar', 'nao-existe-bucket', arq], { url, home });
    assert.strictEqual(r.code, 1);
    assert.match(r.erroJson.message, /404/);
    assert.match(r.erroJson.message, /bucket ou o arquivo não existe/);
    const off = await a2a(['bucket', 'listar'], { url: 'http://127.0.0.1:9899', home });
    assert.strictEqual(off.code, 3);
    assert.strictEqual(off.erroJson.error, 'storage_indisponivel');
    assert.match(off.erroJson.message, /não entram na fila/);
  });

  test('funções de validação e o cliente usam o caminho certo da API de Storage', async () => {
    assert.doesNotThrow(() => validarBucket('logs-2026'));
    assert.throws(() => validarCaminho('a/../b'), /inválido/);
    assert.throws(() => recusarSegredo('C:\\x\\id_rsa'), /segredo/);
    assert.throws(() => recusarSegredo('credentials.json'), /segredo/);
    assert.doesNotThrow(() => recusarSegredo('relatorio.md'));
    const c = new StorageClient({ supabaseUrl: url + '/', supabaseKey: 'k' });
    await c.listBuckets();
    await c.upload('evidencias-agentes', 'dir/arq com.txt'.replace(' ', '_'), Buffer.from('z'), { sobrescrever: true });
    await c.download('evidencias-agentes', 'dir/arq_com.txt');
    const rotas = mock.storageCalls.map(x => `${x.method} ${x.path.replace('/storage/v1', '')}`);
    assert.deepStrictEqual(rotas.slice(-3), [
      'GET /bucket',
      'POST /object/evidencias-agentes/dir/arq_com.txt',
      'GET /object/authenticated/evidencias-agentes/dir/arq_com.txt'
    ]);
    const semConfig = new StorageClient({});
    await assert.rejects(() => semConfig.listBuckets(), /A2A_SUPABASE_URL/);
  });
});
