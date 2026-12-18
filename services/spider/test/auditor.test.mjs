// Testes do auditor constante (node --test): auditoria de prompts e de custo, modo conserto (com um repositório git de verdade e um
// `claude` falso), caça a bugs, registro das execuções e as checagens por arquivo. Sem rede e sem modelo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { auditarBase, auditarPrompts, auditarTexto, conteudoVariavel, extrairBlocos, problemasDeNumeracao } from '../src/auditoria-prompts.mjs';
import { auditarCusto, resumoDeExecucoes } from '../src/auditoria-custo.mjs';
import { consertar, consertavel, lerSaidaClaude, montarPrompt, nomeDaBranch, podeAbrir, propostasPendentes, testeDaArea } from '../src/conserto.mjs';
import { cacarBugs, deveCacar, reconferirCaca, resumoDaFalha, ultimaCaca } from '../src/caca.mjs';
import { execucaoDeClaude, execucoesLocais, registrarExecucao, reenviarPendentes } from '../src/execucoes.mjs';
import { enriquecer, executarAuditor } from '../src/auditor.mjs';
import { carregarConfig } from '../src/config.mjs';
import { rodar } from '../src/util.mjs';
import { interpretar as servicos } from '../checagens/servicos-da-vps.mjs';
import { avaliar as repoVelho } from '../checagens/repos-atualizados.mjs';
import { interpretar as logado } from '../checagens/claude-code-logado.mjs';
import { exportaToken } from '../checagens/fly-token-no-ambiente.mjs';
import { repetidas } from '../checagens/migrations-numeracao.mjs';

const pasta = () => mkdtempSync(path.join(tmpdir(), 'spider-aud-'));
const mkcfg = (extra = {}) => ({ ...carregarConfig({ env: { A2A_SUPABASE_URL: 'https://x.supabase.co', A2A_SUPABASE_KEY: 'k', SPIDER_PASTA: pasta() }, home: '/nao-existe', ler: () => null }), ...extra });

// ---------------------------------------------------------------- auditoria de prompts
test('numeração: duplicada e com pulo, e a lista que recomeça em 1 não é erro', () => {
  assert.deepEqual(problemasDeNumeracao('1. a\n2. b\n3. c'), []);
  assert.equal(problemasDeNumeracao('1. a\n14. b\n14. c')[0]?.tipo, 'pulo');
  const dup = problemasDeNumeracao('1. a\n2. b\n3. c\n3. d\n4. e');
  assert.equal(dup.length, 1);
  assert.equal(dup[0].tipo, 'duplicado');
  assert.deepEqual(problemasDeNumeracao('1. a\n2. b\n\nOutra lista:\n1. x\n2. y'), []);
});

test('conteúdo variável: data, hora, interpolação e uuid no system', () => {
  assert.equal(conteudoVariavel('Você é o Vega.').length, 0);
  assert.ok(conteudoVariavel('Hoje é 2026-10-30 e agora são 10:00').length >= 1);
  assert.ok(conteudoVariavel('Usuário ${nome}').some((v) => /interpolação/.test(v.rotulo)));
  assert.ok(conteudoVariavel('id 3f2b8c1e-1111-4222-8333-444455556666').some((v) => v.rotulo === 'uuid'));
});

test('auditarTexto: system com data vira aviso de cache; mensagem com data não; placeholder perdido é alerta', () => {
  const sys = { arquivo: 'x.ts', tipo: 'system', dono: 'Vega' };
  const a = auditarTexto(sys, 'Regra.\nHoje é 2026-10-30.', 'MANAGER');
  assert.equal(a.length, 1);
  assert.equal(a[0].check, 'prompt_variavel_no_system');
  assert.equal(a[0].conserto, 'spider-vps');
  assert.equal(a[0].arquivo, 'x.ts');
  const msg = { arquivo: 'm.md', tipo: 'mensagem', dono: 'Spider', placeholders: ['{dados}'] };
  assert.deepEqual(auditarTexto({ ...msg, placeholders: [] }, 'Data de hoje 2026-10-30').map((x) => x.check), []);
  const perdido = auditarTexto(msg, 'sem campo');
  assert.equal(perdido[0].check, 'prompt_placeholder_perdido');
  assert.equal(perdido[0].gravidade, 'alerta');
});

test('numeração quebrada em system traz a nota sobre o cache', () => {
  const a = auditarTexto({ arquivo: 'p.ts', tipo: 'system', dono: 'Vega' }, '1. a\n2. b\n2. c', 'MANAGER');
  assert.equal(a[0].check, 'prompt_numeracao');
  assert.match(a[0].nota_de_cache, /regrava a BASE/);
  assert.equal(a[0].alvo, 'p.ts#MANAGER');
});

test('extrairBlocos: template string e constante de strings concatenadas', () => {
  const fonte = 'const A = `um\ndois`;\nexport const B =\n  "' + 'x'.repeat(120) + '" +\n  "' + 'y'.repeat(120) + '";\nconst curto = "oi";';
  const b = extrairBlocos(fonte);
  assert.deepEqual(b.map((x) => x.nome), ['A', 'B']);
  assert.equal(b[1].texto.length, 240);
});

test('auditarPrompts lê arquivos por parâmetro e acha o item duplicado do Vega', () => {
  const ler = (p) => (p.endsWith('papeis.ts') ? 'const MANAGER = `1. a\n2. b\n2. c`;' : null);
  const a = auditarPrompts('/r', { ler });
  assert.equal(a.length, 1);
  assert.equal(a[0].alvo, 'services/agente/src/papeis.ts#MANAGER');
});

test('auditarBase: arquivo mudado desde a BASE congelada vira info e não acusa regra', () => {
  const meta = JSON.stringify({ arquivos: [{ caminho: 'a.md', sha256: createHash('sha256').update('um').digest('hex') }, { caminho: 'b.md', sha256: createHash('sha256').update('dois').digest('hex') }] });
  const arquivos = { 'services/agente/base/BASE.meta.json': meta, 'a.md': 'um', 'b.md': 'DOIS' };
  const ler = (p) => { const k = p.replaceAll('\\', '/').replace(/^\/r\//, ''); return k in arquivos ? Buffer.from(arquivos[k]) : null; };
  const a = auditarBase('/r', { ler });
  assert.equal(a.length, 1);
  assert.equal(a[0].gravidade, 'info');
  assert.match(a[0].detalhe, /b\.md/);
  assert.equal(a[0].conserto, 'nenhum');
});

// ---------------------------------------------------------------- auditoria de custo
test('custo: conversas frias, Opus dominante, cache baixo e conversa cara viram achados com causa e correção', () => {
  const rel = {
    dias: 1,
    total: {},
    conversas: [
      { titulo: 'Rotina: a', usd: 1.5, chamadas: 3, fria: true }, { titulo: 'Rotina: b', usd: 1.5, chamadas: 3, fria: true },
      { titulo: 'Distilla: x', usd: 7, chamadas: 30, fria: true }, { titulo: 'chat', usd: 0.05, chamadas: 2, fria: false },
    ],
    por_modelo: [{ modelo: 'claude-opus-5-5', usd: 20 }, { modelo: 'claude-sonnet-5-5', usd: 5 }],
    por_dia: [{ dia: '2026-10-28', usd: 5, chamadas: 20, cache_lido_pct: 90, frias: 0 }, { dia: '2026-10-29', usd: 5, chamadas: 20, cache_lido_pct: 90, frias: 0 }, { dia: '2026-10-30', usd: 25, chamadas: 50, cache_lido_pct: 40, frias: 3 }],
  };
  const a = auditarCusto(rel);
  const checks = a.map((x) => x.check);
  for (const c of ['custo_conversa_fria', 'custo_opus_dominante', 'cache_baixo_no_dia', 'custo_acima_da_media', 'custo_conversa_cara']) assert.ok(checks.includes(c), c);
  for (const x of a) { assert.ok(x.causa && x.correcao, `${x.check} sem causa/correção`); assert.equal(x.conserto, 'nenhum'); }
  assert.deepEqual(auditarCusto(null), []);
  assert.deepEqual(auditarCusto({ dias: 1, conversas: [], por_modelo: [], por_dia: [] }), []);
});

test('resumoDeExecucoes soma o equivalente em API e conta por resultado', () => {
  const r = resumoDeExecucoes([{ custo_equivalente_usd: 0.4, duracao_ms: 1000, resultado: 'proposta' }, { custo_equivalente_usd: 0.1, duracao_ms: 500, resultado: 'erro' }]);
  assert.equal(r.equivalente_usd, 0.5);
  assert.deepEqual(r.por_resultado, { proposta: 1, erro: 1 });
});

// ---------------------------------------------------------------- conserto
const achadoPrompt = { check: 'prompt_numeracao', gravidade: 'aviso', alvo: 'services/agente/src/papeis.ts#MANAGER', arquivo: 'services/agente/src/papeis.ts', tipo: 'prompt', conserto: 'spider-vps', detalhe: 'item 2 duplicado', causa: 'c', correcao: 'k' };

test('consertavel, nome da branch e saída do claude', () => {
  assert.ok(consertavel(achadoPrompt));
  assert.ok(!consertavel({ ...achadoPrompt, conserto: 'ia' }));
  assert.ok(!consertavel({ ...achadoPrompt, arquivo: undefined }));
  assert.match(nomeDaBranch(achadoPrompt), /^spider\/prompt-numeracao-[0-9a-f]{8}$/);
  assert.equal(nomeDaBranch(achadoPrompt), nomeDaBranch({ ...achadoPrompt }));
  const j = lerSaidaClaude('aviso\n{"result":"feito","total_cost_usd":0.2,"session_id":"s"}\n');
  assert.equal(j.result, 'feito');
  assert.equal(lerSaidaClaude('sem json'), null);
  assert.equal(testeDaArea('services/spider/src/x.mjs').cwd, 'services/spider');
  assert.equal(testeDaArea('agentes/x.md'), null);
});

test('montarPrompt preenche os campos (e não interpreta $ do texto do achado)', () => {
  const p = montarPrompt({ ...achadoPrompt, detalhe: 'custa US$ 1 e $& não vale' });
  assert.match(p, /prompt_numeracao: custa US\$ 1 e \$& não vale/);
  assert.match(p, /Arquivo principal: services\/agente\/src\/papeis\.ts/);
  assert.ok(!p.includes('{achado}') && !p.includes('{teste}'));
  assert.match(p, /^MÉTODO DO GABRIEL/);
});

test('podeAbrir: ritmo, tentativas e o que já tem resultado', () => {
  const cfg = mkcfg();
  const b = nomeDaBranch(achadoPrompt);
  assert.ok(podeAbrir(achadoPrompt, {}, cfg).ok);
  assert.ok(!podeAbrir(achadoPrompt, { [b]: { estado: 'proposta' } }, cfg).ok);
  assert.ok(!podeAbrir(achadoPrompt, { [b]: { estado: 'erro', tentativas: cfg.consertoTentativas } }, cfg).ok);
  assert.ok(podeAbrir(achadoPrompt, { [b]: { estado: 'erro', tentativas: 1 } }, cfg).ok);
  assert.ok(!podeAbrir(achadoPrompt, {}, { ...cfg, consertos: false }).ok);
  const hoje = Object.fromEntries(Array.from({ length: cfg.consertoPorDia }, (_, i) => [`spider/x${i}`, { estado: 'proposta', em: new Date().toISOString() }]));
  assert.ok(!podeAbrir(achadoPrompt, hoje, cfg).ok);
});

/** Repositório git de verdade (com origin) em que o prompt do Vega tem o item duplicado. */
async function repoDeTeste() {
  const raiz = pasta();
  const origin = path.join(raiz, 'origin.git');
  const repo = path.join(raiz, 'repo');
  const g = (cwd, ...a) => rodar('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd });
  mkdirSync(origin);
  await g(origin, 'init', '--bare', '-b', 'main');
  mkdirSync(path.join(repo, 'services/agente/src'), { recursive: true });
  await g(repo, 'init', '-b', 'main');
  writeFileSync(path.join(repo, 'services/agente/src/papeis.ts'), 'const MANAGER = `1. a\n2. b\n2. c`;\n');
  await g(repo, 'add', '-A');
  await g(repo, 'commit', '-q', '-m', 'inicio');
  await g(repo, 'remote', 'add', 'origin', origin);
  await g(repo, 'push', '-q', '-u', 'origin', 'main');
  return { raiz, origin, repo, g };
}

test('consertar: worktree, claude falso corrige, auditoria confirma, commit na branch e push (sem tocar na main)', async () => {
  const { raiz, repo, g } = await repoDeTeste();
  const cfg = mkcfg({ repo, consertoDir: path.join(raiz, 'consertos'), consertoPush: true });
  const achado = auditarPrompts(repo)[0];
  assert.equal(achado.check, 'prompt_numeracao');
  const chamadas = [];
  const rpcs = [];
  const run = async (cmd, args, op) => {
    if (cmd === 'claude') {
      chamadas.push({ args, cwd: op.cwd, apiKey: op.env.ANTHROPIC_API_KEY });
      const f = path.join(op.cwd, 'services/agente/src/papeis.ts');
      writeFileSync(f, 'const MANAGER = `1. a\n2. b\n3. c`;\n');
      return { codigo: 0, ms: 5, erro: '', saida: JSON.stringify({ result: 'renumerei o item 3', total_cost_usd: 0.21, session_id: 's1', duration_ms: 4000, usage: { input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 300, cache_creation_input_tokens: 40 }, modelUsage: { 'claude-sonnet-5-5': {} } }) };
    }
    return { codigo: 0, ms: 1, erro: '', saida: 'ok' }; // o teste da área (services/agente) passa
  };
  const rpc = async (fn, corpo) => { rpcs.push({ fn, corpo }); return { novo: true }; };
  const reg = await consertar(achado, { cfg, rpc, run });
  assert.equal(reg.estado, 'proposta', reg.detalhe);
  assert.match(reg.branch, /^spider\/prompt-numeracao-/);
  assert.equal(chamadas.length, 1);
  assert.equal(chamadas[0].apiKey, '', 'sem chave de API: assinatura');
  assert.ok(chamadas[0].args.includes('acceptEdits') && chamadas[0].args.includes('-p'));
  // a branch existe, tem 1 commit à frente da main e a main continua intacta
  const ahead = (await g(repo, 'rev-list', '--count', `main..${reg.branch}`)).saida.trim();
  assert.equal(ahead, '1');
  assert.match(readFileSync(path.join(repo, 'services/agente/src/papeis.ts'), 'utf8'), /2\. c/);
  assert.equal((await g(repo, 'ls-remote', '--heads', 'origin', reg.branch)).saida.includes(reg.branch), true);
  assert.equal(existsSync(path.join(cfg.consertoDir, reg.branch.replace('spider/', ''))), false, 'worktree removida');
  // execução registrada com tokens e equivalente em API
  const ex = rpcs.find((r) => r.fn === 'spider_execucao_registrar').corpo.p;
  assert.equal(ex.tipo, 'conserto');
  assert.equal(ex.resultado, 'proposta');
  assert.equal(ex.custo_equivalente_usd, 0.21);
  assert.equal(ex.cache_read_tokens, 300);
  assert.equal(ex.modelo, 'claude-sonnet-5-5');
  // a proposta fica pendente (não mesclada) e some quando a main a recebe
  const estado = { [reg.branch]: reg };
  assert.equal((await propostasPendentes(cfg, estado)).length, 1);
  await g(repo, 'merge', '-q', '--ff-only', reg.branch);
  await g(repo, 'push', '-q', 'origin', 'main');
  assert.equal((await propostasPendentes({ ...cfg }, estado)).length, 0);
  assert.equal(estado[reg.branch].estado, 'mesclada');
});

test('consertar: claude sem mudança, claude que erra e teste que falha não geram commit', async () => {
  const { raiz, repo, g } = await repoDeTeste();
  const cfg = mkcfg({ repo, consertoDir: path.join(raiz, 'consertos'), consertoPush: false });
  const achado = auditarPrompts(repo)[0];
  const rpc = async () => ({});
  const claude = (saida, codigo = 0, edita = false) => async (cmd, args, op) => {
    if (cmd === 'claude') {
      if (edita) writeFileSync(path.join(op.cwd, 'services/agente/src/papeis.ts'), 'const MANAGER = `1. a\n2. b\n3. c`;\n');
      return { codigo, ms: 1, erro: 'falhou', saida: JSON.stringify(saida) };
    }
    return { codigo: 1, ms: 1, erro: '', saida: 'not ok 1 - cache' }; // o teste da área falha
  };
  assert.equal((await consertar(achado, { cfg, rpc, run: claude({ result: 'nada a fazer' }) })).estado, 'sem_mudanca');
  assert.equal((await consertar(achado, { cfg, rpc, run: claude({ result: 'x', is_error: true }, 1) })).estado, 'erro');
  const falho = await consertar(achado, { cfg, rpc, run: claude({ result: 'mudei' }, 0, true) });
  assert.equal(falho.estado, 'teste_falhou');
  assert.match(falho.detalhe, /falhou/);
  assert.equal((await g(repo, 'rev-list', '--count', `main..${falho.branch}`)).saida.trim(), '0');
});

test('consertar: correção que não resolve o achado (a auditoria ainda o vê) fica como teste_falhou', async () => {
  const { raiz, repo } = await repoDeTeste();
  const cfg = mkcfg({ repo, consertoDir: path.join(raiz, 'consertos'), consertoPush: false });
  const achado = auditarPrompts(repo)[0];
  const run = async (cmd, args, op) => {
    if (cmd === 'claude') { writeFileSync(path.join(op.cwd, 'services/agente/src/papeis.ts'), 'const MANAGER = `1. a\n2. b\n2. c\n\n(editado)`;\n'); return { codigo: 0, ms: 1, erro: '', saida: JSON.stringify({ result: 'ok' }) }; }
    return { codigo: 0, ms: 1, erro: '', saida: '' };
  };
  const r = await consertar(achado, { cfg, rpc: async () => ({}), run });
  assert.equal(r.estado, 'teste_falhou');
  assert.match(r.detalhe, /continua na auditoria/);
});

// ---------------------------------------------------------------- caça a bugs
test('caça: falha vira achado com arquivo e conserto; sucesso não; resultado registrado e guardado', async () => {
  const cfg = mkcfg({ repo: pasta() });
  mkdirSync(path.join(cfg.repo, 'services/spider'), { recursive: true });
  mkdirSync(path.join(cfg.repo, 'services/agente'), { recursive: true });
  const rpcs = [];
  const run = async (cmd, args, op) => op.cwd.endsWith('agente') && cmd === 'node'
    ? { codigo: 1, ms: 1200, erro: '', saida: '# Subtest: x\nnot ok 3 - loop usa a lista fixa\n# fail 1' }
    : { codigo: 0, ms: 300, erro: '', saida: 'ok' };
  const r = await cacarBugs({ cfg, rpc: async (fn, c) => { rpcs.push({ fn, c }); return {}; }, run });
  assert.equal(r.resultados.length, 3, 'só as pastas que existem');
  assert.equal(r.achados.length, 1);
  assert.equal(r.achados[0].check, 'bug_teste_falhando');
  assert.equal(r.achados[0].arquivo, 'services/agente/');
  assert.equal(r.achados[0].conserto, 'spider-vps');
  assert.match(r.achados[0].detalhe, /not ok 3/);
  assert.equal(rpcs[0].c.p.tipo, 'caca');
  assert.equal(rpcs[0].c.p.resultado, 'falhou');
  assert.ok(ultimaCaca(cfg).vigente);
  assert.equal(deveCacar({ ...cfg, cacaHora: '00:00' }), false, 'já caçou hoje');
  assert.match(resumoDaFalha('a\nerror TS2345: tipo errado\nb'), /TS2345/);
});

test('caça: reconfere só o que falhou; o que passou sai dos achados e do caca.json (o caso fecha sozinho)', async () => {
  const cfg = mkcfg({ repo: pasta() });
  mkdirSync(path.join(cfg.repo, 'services/spider'), { recursive: true });
  mkdirSync(path.join(cfg.repo, 'services/agente'), { recursive: true });
  const rodados = [];
  const falha = async (cmd, args, op) => op.cwd.endsWith('agente') && cmd === 'node'
    ? { codigo: 1, ms: 100, erro: '', saida: 'not ok 1 - mapa' } : { codigo: 0, ms: 1, erro: '', saida: '' };
  const agora = Date.now();
  await cacarBugs({ cfg, rpc: async () => ({}), run: falha, agora });
  assert.equal(ultimaCaca(cfg, agora).achados.length, 1);

  // consertado: passa agora; só o comando que falhou roda de novo
  const passa = async (cmd, args, op) => { rodados.push(op.cwd); return { codigo: 0, ms: 5, erro: '', saida: '' }; };
  const rpcs = [];
  const depois = agora + 40 * 60e3;
  const r = await reconferirCaca({ cfg, rpc: async (fn, c) => { rpcs.push(c.p); return {}; }, run: passa, agora: depois });
  assert.equal(rodados.length, 1, 'não roda de novo o que já passava');
  assert.ok(rodados[0].endsWith('agente'));
  assert.equal(r.achados.length, 0);
  assert.deepEqual(r.reconferidos.map((x) => x.ok), [true]);
  assert.equal(ultimaCaca(cfg, depois).achados.length, 0, 'caca.json atualizado');
  assert.equal(rpcs[0].achado, 'bug_resolvido');

  // sem falha guardada não roda nada
  rodados.length = 0;
  await reconferirCaca({ cfg, rpc: async () => ({}), run: passa, agora: depois + 60e3 });
  assert.equal(rodados.length, 0);
});

test('caça: falha que continua fica com o detalhe novo e só é reconferida a cada 30 min', async () => {
  const cfg = mkcfg({ repo: pasta() });
  mkdirSync(path.join(cfg.repo, 'services/agente'), { recursive: true });
  const agora = Date.now();
  let vezes = 0;
  const falha = async () => { vezes += 1; return { codigo: 1, ms: 1, erro: '', saida: 'not ok 2 - ainda quebrado' }; };
  await cacarBugs({ cfg, rpc: async () => ({}), run: falha, agora });
  vezes = 0;
  const r1 = await reconferirCaca({ cfg, rpc: async () => ({}), run: falha, agora: agora + 31 * 60e3 });
  assert.equal(vezes, 2, 'os dois comandos do agente (testes e typecheck) falham no mock');
  assert.equal(r1.achados.length, 2);
  assert.match(r1.achados[0].detalhe, /continua falhando/);
  const r2 = await reconferirCaca({ cfg, rpc: async () => ({}), run: falha, agora: agora + 35 * 60e3 });
  assert.equal(vezes, 2, 'dentro de 30 min não roda de novo');
  assert.equal(r2.achados.length, 2);
});

test('caça: estouro de tempo não propõe conserto', async () => {
  const cfg = mkcfg({ repo: pasta() });
  mkdirSync(path.join(cfg.repo, 'services/spider'), { recursive: true });
  const r = await cacarBugs({ cfg, rpc: async () => ({}), run: async () => ({ codigo: 124, ms: 1, erro: '', saida: '' }) });
  assert.equal(r.achados[0].conserto, 'nenhum');
});

// ---------------------------------------------------------------- registro das execuções
test('execuções: grava no painel; sem a função no banco vai para a fila local e é reenviada', async () => {
  const cfg = mkcfg();
  const exec = execucaoDeClaude({ tipo: 'conserto', achado: 'a', alvo: 'b', branch: 'spider/x', inicio: Date.now(), resultado: 'proposta', detalhe: 'd', ms: 10, saida: { total_cost_usd: 0.5, usage: { input_tokens: 1 }, session_id: 's' } });
  assert.match(exec.id, /^[0-9a-f-]{36}$/);
  assert.equal(await registrarExecucao(async () => { throw new Error('404'); }, cfg, exec), false);
  assert.equal(execucoesLocais(cfg).length, 1);
  const enviadas = [];
  assert.deepEqual(await reenviarPendentes(async (fn, c) => { enviadas.push(c.p.id); return {}; }, cfg), { enviadas: 1, restam: 0 });
  assert.deepEqual(enviadas, [exec.id]);
  assert.deepEqual(await reenviarPendentes(async () => ({}), cfg), { enviadas: 0, restam: 0 });
  assert.equal(await registrarExecucao(async () => ({}), mkcfg({ seco: true }), exec), false, 'modo seco não grava');
});

// ---------------------------------------------------------------- o ciclo do auditor
test('executarAuditor: audita, abre um conserto por ciclo, devolve nota da proposta e causa/correção em tudo', async () => {
  const { raiz, repo, g } = await repoDeTeste();
  const cfg = mkcfg({ repo, consertoDir: path.join(raiz, 'c'), consertoPush: false });
  const abertos = [];
  const consertarFn = async (a, o) => { abertos.push(a.check); await g(repo, 'checkout', '-q', '-b', nomeDaBranch(a)); await g(repo, 'commit', '-q', '--allow-empty', '-m', 'proposta'); await g(repo, 'checkout', '-q', 'main'); return { branch: nomeDaBranch(a), estado: 'proposta', check: a.check, alvo: a.alvo, commit: 'abc1234', detalhe: 'ok', tentativas: 1, em: new Date().toISOString() }; };
  const rpc = async (fn) => (fn === 'eficiencia_relatorio' ? { dias: 1, conversas: [], por_modelo: [], por_dia: [] } : {});
  const r = await executarAuditor({ cfg, rpc, consertarFn });
  assert.deepEqual(abertos, ['prompt_numeracao']);
  assert.equal(r.conserto.resultado, 'proposta');
  assert.ok(r.achados.some((a) => a.check === 'prompt_numeracao' && a.causa && a.correcao));
  // segundo ciclo: a proposta existe, não abre outro conserto igual e a nota continua
  const nota = JSON.parse(readFileSync(path.join(cfg.pasta, 'consertos.json'), 'utf8'));
  assert.equal(Object.values(nota)[0].estado, 'proposta');
  // modo seco: nunca abre conserto
  const seco = await executarAuditor({ cfg: { ...cfg, seco: true, pasta: pasta() }, rpc, consertarFn });
  assert.equal(seco.conserto, null);
  assert.equal(abertos.length, 1);
});

test('enriquecer: só completa achado de log com o playbook, nunca o do auditor', () => {
  assert.ok(enriquecer({ check: 'erro_repetido', detalhe: 'limit_reached na conta 2' }).causa);
  const base = { check: 'base_defasada', detalhe: 'a BASE mudou' };
  assert.equal(enriquecer(base).causa, undefined);
});

// ---------------------------------------------------------------- checagens por arquivo
test('checagens: serviços, repositório velho, login do Claude, token da Fly e migrations repetidas', () => {
  assert.equal(servicos(['a', 'b', 'c'], 'active\nfailed\nwaiting').length, 1);
  assert.equal(servicos(['a', 'b'], 'active\nwaiting').length, 0);
  assert.equal(repoVelho(10), null);
  assert.equal(repoVelho(120).gravidade, 'aviso');
  assert.equal(logado('{"loggedIn":true}'), null);
  assert.equal(logado('{"loggedIn":false}').gravidade, 'alerta');
  assert.equal(logado('erro qualquer'), null);
  assert.ok(exportaToken('export FLY_API_TOKEN=abc'));
  assert.ok(!exportaToken('# FLY_API_TOKEN=abc\nPATH=x'));
  const rep = repetidas(['20261030320000_a.sql', '20261030320000_b.sql', '20261030330000_c.sql', 'README.md']);
  assert.equal(rep.length, 1);
  assert.equal(rep[0][1].length, 2);
});

test('a pasta checagens carrega e cada checagem exporta nome e checar', async () => {
  const dir = new URL('../checagens', import.meta.url);
  const nomes = readdirSync(dir).filter((f) => f.endsWith('.mjs'));
  assert.ok(nomes.length >= 6);
  for (const f of nomes) {
    const m = await import(new URL(`../checagens/${f}`, import.meta.url));
    assert.equal(typeof m.checar, 'function', f);
    assert.ok(m.nome, f);
  }
});

test('revisão diária: `$&` e `$\'` nos dados não inflam o pedido e o teto da mensagem vale', async () => {
  const { montarPedido } = await import('../src/ia.mjs');
  const dados = { janela: { horas: 24 }, logs: { agentes: [], mensagens: [{ texto: "custo US$& e $' e $` repetidos ".repeat(200) }] } };
  const p = montarPedido(dados, mkcfg(), () => 'horas {horas}\n{dados}');
  assert.ok(p.length <= 19_900);
  assert.match(p, /^MÉTODO DO GABRIEL[\s\S]*\n\nhoras 24/); // o aviso do método (processo/08) abre o pedido
  assert.ok(!p.includes('{dados}'));
});

test('cache-do-agente: TTL fora de 1h, mudança entre boots e rajada com conversa fria atribuída', async () => {
  const { lerBoots, avaliar } = await import('../checagens/cache-do-agente.mjs');
  const t = (m) => new Date(Date.UTC(2026, 9, 31, 1, m)).toISOString();
  const linha = (m, ttl, base, ferr) => `{"ts":"${t(m)}","nivel":"info","msg":"agente_no_ar","cache_ttl":"${ttl}","base_sha":"${base}","ferramentas_sha":"${ferr}"}`;
  const boots = lerBoots(['ruído', linha(0, '5m', 'a', 'f1'), linha(10, '5m', 'a', 'f1'), linha(20, '5m', 'a', 'f2'), linha(30, '5m', 'b', 'f2')].join('\n'));
  assert.equal(boots.length, 4);
  const a = avaliar(boots, 2);
  assert.deepEqual(a.map((x) => x.alvo), ['cache_ttl', 'boot_do_agente', 'deploys_em_rajada']);
  assert.match(a[2].causa, /ferramentas/);
  assert.deepEqual(avaliar(lerBoots(linha(0, '1h', 'a', 'f1')), 3), []);
  assert.deepEqual(avaliar([], 1), []);
});

// ---- receitas das frentes (31/10/2026): memória recente sem receita no Spider nem na Distilla
import { checar as checarReceitas, semReceita, dizSemReceita } from '../checagens/receitas-das-frentes.mjs';

test('receitas-das-frentes: só aponta a memória que nenhum dos dois cita', () => {
  const a = semReceita(['2026-10-31--a.md', '2026-10-31--b.md'], 'receita citando 2026-10-31--a.md');
  assert.equal(a.length, 1);
  assert.deepEqual(a[0].faltam, ['2026-10-31--b.md']);
  assert.equal(a[0].gravidade, 'info');
  assert.deepEqual(semReceita(['2026-10-31--a.md'], '2026-10-31--a.md'), []);
  assert.deepEqual(semReceita(['2026-10-31--a.md'], '', new Set(['2026-10-31--a.md'])), []);
  assert.equal(dizSemReceita('# x\n\n- **Receita:** não se aplica (só correção)'), true);
  assert.equal(dizSemReceita('# x\n\nReceita: não se aplica'), true);
  assert.equal(dizSemReceita('# x\n\n**Receita**: nenhuma'), true);
  assert.equal(dizSemReceita('o passo tem receita: sim'), false);
});

test('receitas-das-frentes: lê memórias recentes do repositório e ignora as antigas', async () => {
  const repo = mkdtempSync(path.join(tmpdir(), 'receitas-'));
  mkdirSync(path.join(repo, 'docs', 'memorias'), { recursive: true });
  mkdirSync(path.join(repo, 'agentes', 'spider'), { recursive: true });
  mkdirSync(path.join(repo, 'agentes', 'distilla'), { recursive: true });
  for (const f of ['2026-10-31--nova.md', '2026-10-31--front.md', '2026-10-20--velha.md', 'README.md']) writeFileSync(path.join(repo, 'docs', 'memorias', f), 'x');
  writeFileSync(path.join(repo, 'agentes', 'spider', 'TREINAMENTO.md'), '');
  writeFileSync(path.join(repo, 'agentes', 'distilla', '04_receitas.md'), 'ver 2026-10-31--front.md');
  const a = await checarReceitas({ cfg: { repo }, agora: Date.parse('2026-10-31T12:00:00Z') });
  assert.deepEqual(a[0].faltam, ['2026-10-31--nova.md']);
});

test('repo-pelo-cursor: avisa só quando a leitura direta passa do Cloud Cursor', async () => {
  const { avaliar, checar } = await import('../checagens/repo-pelo-cursor.mjs');
  assert.deepEqual(avaliar({ direto: 0, pelo_cursor: 0 }), []);
  assert.deepEqual(avaliar({ direto: 2, pelo_cursor: 5 }), []);
  const [a] = avaliar({ horas: 24, direto: 7, pelo_cursor: 1, por_ferramenta: { ler_arquivo_repo: 7 }, conversas_diretas: ['t1', 't2'] });
  assert.equal(a.gravidade, 'aviso');
  assert.match(a.detalhe, /7 vez\(es\) \(2 conversa/);
  assert.deepEqual(await checar({ rpc: async () => { throw new Error('sem função'); } }), []);
});

import { avaliar as avaliarMaquinaViva } from '../checagens/maquina-viva.mjs';

test('maquina-viva: ciclo parado, corpo com erro e corpo sem família viram achados; ciclo recente e limpo, nada', () => {
  const agora = Date.parse('2026-10-31T20:00:00Z');
  assert.deepEqual(avaliarMaquinaViva({ ultimoCiclo: '2026-10-31T19:40:00Z', feitos: [{ corpo: 'secoes/k2con--parceiros', ok: true }] }, agora), []);
  const a = avaliarMaquinaViva({ ultimoCiclo: '2026-10-31T05:00:00Z', feitos: [{ corpo: 'secoes/iocus--admin', ok: false, erro: 'fábrica tudo: x' }], semFamilia: ['pecas/planeta-novo (planeta)'] }, agora);
  assert.deepEqual(a.map((x) => x.alvo), ['maquina-viva', 'secoes/iocus--admin', 'fabrica-de-pecas']);
  assert.deepEqual(avaliarMaquinaViva(null), []);
});

test('pool-do-banco: avisa perto de lotar, alerta lotado e aponta transação parada', async () => {
  const { avaliar } = await import('../checagens/pool-do-banco.mjs');
  assert.deepEqual(avaliar({ pooler: 5, transacoes_paradas: 0 }), []);
  assert.equal(avaliar({ pooler: 12 })[0].gravidade, 'aviso');
  assert.equal(avaliar({ pooler: 15 })[0].gravidade, 'alerta');
  assert.equal(avaliar({ pooler: 2, transacoes_paradas: 4 })[0].alvo, 'transacoes_paradas');
  assert.deepEqual(avaliar(null), []);
});

test('modelos-por-tarefa: Opus no chat, Opus lendo e Opus pesando no gasto do dia', async () => {
  const { avaliar } = await import('../checagens/modelos-por-tarefa.mjs');
  assert.deepEqual(avaliar({ opus_no_chat: 0, opus_lendo: 0, opus_parte_do_custo: 0.2, custo_total_usd: 5 }), []);
  assert.deepEqual(avaliar({ opus_no_chat: 2 }).map((a) => a.alvo), ['opus_no_chat']);
  assert.deepEqual(avaliar({ nao_haiku_no_chat: 3 }).map((a) => a.alvo), ['chat_fora_do_haiku']);
  assert.deepEqual(avaliar({ opus_lendo: 1 }).map((a) => a.alvo), ['opus_lendo']);
  assert.deepEqual(avaliar({ opus_parte_do_custo: 0.7, custo_total_usd: 10 }).map((a) => a.alvo), ['opus_parte_do_custo']);
  assert.deepEqual(avaliar({ opus_parte_do_custo: 0.9, custo_total_usd: 1 }), []);
});

test('checagem aviso-do-metodo: aponta o que ficou sem o aviso e passa quando tudo leva', async () => {
  const { avaliar } = await import('../checagens/aviso-do-metodo.mjs');
  const AVISO = 'MÉTODO DO GABRIEL ... processo/09 ... Para de pressupor';
  const tudo = {
    'processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md': 'x', 'processo/09_METODO_COMPLETO_DE_EFICIENCIA.md': 'x', 'docs/integracoes/aviso-do-metodo.txt': AVISO,
    'services/agente/base/BASE.txt': AVISO, 'services/agente/base/DISTILLA_BASE.txt': AVISO, 'services/agente/src/papeis.ts': AVISO,
    'services/executor-vps/src/aviso.mjs': 'x', 'services/executor-vps/src/prompts.mjs': 'comAviso',
    'services/spider/src/aviso.mjs': 'x', 'services/spider/src/ia.mjs': 'comAviso', 'services/spider/src/conserto.mjs': 'comAviso',
    'services/oficina-gpt/src/aviso.mjs': 'x', 'services/oficina-gpt/src/oficina.mjs': 'comAviso',
  };
  assert.deepEqual(avaliar((p) => tudo[p] ?? null), []);
  const quebrado = { ...tudo, 'services/agente/base/BASE.txt': 'sem nada', 'services/spider/src/ia.mjs': 'sem' };
  assert.deepEqual(avaliar((p) => quebrado[p] ?? null).map((a) => a.alvo), ['services/agente/base/BASE.txt', 'services/spider/src/ia.mjs']);
  assert.equal(avaliar((p) => tudo[p] ?? null, { copiaDoSpider: false })[0].alvo, '/opt/spider/src/aviso.mjs');
  const sem6a = { ...tudo, 'services/agente/base/BASE.txt': 'MÉTODO DO GABRIEL sem a regra' };
  assert.match(avaliar((p) => sem6a[p] ?? null)[0].detalhe, /sem o item 6a/);
});
