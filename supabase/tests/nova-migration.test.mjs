// Teste do gerador de migrations (supabase/scripts/nova-migration.mjs). Não chama o Supabase.
// Rodar: node --test supabase/tests/nova-migration.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { nomeParaArquivo, proximoTimestamp, esqueleto, carregarEnv, planoDeAplicacao, executar } from '../scripts/nova-migration.mjs';

const script = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'nova-migration.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nova-migration-'));

describe('nova-migration', () => {
  test('nome vira snake_case sem acento', () => {
    assert.strictEqual(nomeParaArquivo('Tabela de Relatórios (v2)!'), 'tabela_de_relatorios_v2');
    assert.strictEqual(nomeParaArquivo('  coluna   nova  '), 'coluna_nova');
    assert.strictEqual(nomeParaArquivo('???'), '');
  });

  test('o timestamp é sempre maior que o da última migration da pasta', () => {
    const dir = tmp();
    fs.writeFileSync(path.join(dir, '20990101000000_futura.sql'), '');
    assert.strictEqual(proximoTimestamp(dir, new Date(Date.UTC(2026, 9, 28, 14, 0, 0))), '20990101000001');
    assert.strictEqual(proximoTimestamp(tmp(), new Date(Date.UTC(2026, 9, 28, 14, 5, 9))), '20261028140509');
  });

  test('cria o arquivo com esqueleto seguro e não sobrescreve', () => {
    const dir = tmp();
    const saidas = [];
    const r = executar(['Tabela de relatórios', '--dir', dir], { saida: (s) => saidas.push(s) });
    assert.match(path.basename(r.arquivo), /^\d{14}_tabela_de_relatorios\.sql$/);
    const sql = fs.readFileSync(r.arquivo, 'utf8');
    assert.match(sql, /enable row level security/);
    assert.match(sql, /revoke all on painel\.exemplo from public, anon, authenticated, service_role/);
    assert.match(sql, /grant execute on function painel\.exemplo_fn\(jsonb\) to service_role/);
    assert.match(sql, /Nunca "revoke \.\.\. on all functions"/);
    const padroesDeSegredo = [['e', 'yJ'], ['sk', 'ant'], ['PRIVATE', 'KEY']].map((p) => new RegExp(p.join(p[0] === 'sk' ? '-' : p[0] === 'PRIVATE' ? ' ' : '')));
    assert.ok(!padroesDeSegredo.some((re) => re.test(sql)), 'sem segredo no esqueleto');
    assert.strictEqual(esqueleto('x', '20260101000000').includes('20260101000000'), true);
    // segunda chamada no mesmo segundo: o timestamp avança, não sobrescreve
    const r2 = executar(['Tabela de relatórios', '--dir', dir], { saida: () => {} });
    assert.notStrictEqual(r2.arquivo, r.arquivo);
    assert.strictEqual(fs.readdirSync(dir).length, 2);
  });

  test('sem nome e sem --aplicar dá erro claro', () => {
    assert.throws(() => executar(['--dir', tmp()], { saida: () => {} }), /Informe o nome da mudança/);
  });

  test('--simular não cria arquivo nem executa nada, e só mostra NOMES de variáveis', () => {
    const dir = tmp();
    const saidas = [];
    const r = executar(['coluna nova', '--aplicar', '--simular', '--dir', dir], { raiz: tmp(), saida: (s) => saidas.push(s) });
    assert.strictEqual(fs.readdirSync(dir).length, 0);
    assert.deepStrictEqual(r.variaveis, ['SUPABASE_PROJECT_REF', 'SUPABASE_DB_PASSWORD']);
    assert.ok(r.comandos.some(c => c.includes('db push')));
    assert.ok(r.comandos.some(c => c.includes('link --project-ref $SUPABASE_PROJECT_REF')));
    assert.ok(!saidas.join('').includes('SUPABASE_DB_PASSWORD=')); // nenhuma atribuição com valor
  });

  test('o plano de aplicação exige as duas variáveis e lê o .env.local sem imprimir valores', () => {
    assert.throws(() => planoDeAplicacao({}), /SUPABASE_PROJECT_REF, SUPABASE_DB_PASSWORD/);
    const dir = tmp();
    fs.writeFileSync(path.join(dir, '.env.local'), '# comentário\nSUPABASE_PROJECT_REF="ref-de-teste"\nSUPABASE_DB_PASSWORD=senha-de-teste\n');
    const env = carregarEnv(path.join(dir, '.env.local'));
    assert.strictEqual(env.SUPABASE_PROJECT_REF, 'ref-de-teste');
    const plano = planoDeAplicacao(env);
    assert.strictEqual(plano.length, 2);
    const impresso = JSON.stringify(plano.map(p => p.args));
    assert.ok(!impresso.includes('senha-de-teste'), 'a senha nunca vai em argumento');
    assert.ok(!impresso.includes('ref-de-teste'), 'nem o valor do ref aparece no plano impresso (só o nome da variável)');
  });

  test('pela linha de comando: cria o arquivo e imprime JSON', () => {
    const dir = tmp();
    const r = spawnSync(process.execPath, [script, 'via linha de comando', '--dir', dir], { encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.ok(fs.existsSync(out.arquivo));
    const r2 = spawnSync(process.execPath, [script], { encoding: 'utf8' });
    assert.strictEqual(r2.status, 1);
    assert.match(JSON.parse(r2.stderr).message, /Informe o nome/);
  });
});
