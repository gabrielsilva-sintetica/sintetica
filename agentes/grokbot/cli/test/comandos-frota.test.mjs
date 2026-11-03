import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MockSupabaseServer } from './mock-supabase.js';
import { a2a } from './helpers.mjs';

describe('Frota do Grok pelo CLI (e2e contra o servidor falso)', () => {
  let mock;
  let url;
  let home;
  before(async () => {
    mock = new MockSupabaseServer(9894);
    url = await mock.start();
  });
  after(async () => { await mock.stop(); });
  beforeEach(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'a2a-frota-'));
    mock.calls.length = 0;
  });
  const ultimo = (func) => mock.calls.filter((c) => c.func === func).at(-1);

  test('bot registrar usa o próprio slug e leva pai, projeto, seção e conversa', async () => {
    const r = await a2a(['bot', 'registrar', '--nome', 'K2CON · API de pagamentos', '--pai', 'grok-task-giver', '--projeto', 'k2con',
      '--secao', 'K2CON', '--conversa', '11111111-1111-1111-1111-111111111111'], { url, home, extraEnv: { A2A_AGENT_SLUG: 'k2con-api-pagamentos' } });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('register_grok_bot').body.p;
    assert.strictEqual(p.slug, 'k2con-api-pagamentos');
    assert.strictEqual(p.parent, 'grok-task-giver');
    assert.strictEqual(p.section, 'K2CON');
    assert.strictEqual(p.origin_thread_id, '11111111-1111-1111-1111-111111111111');
  });

  test('bot agente upsert registra o chat que o bot opera, com ref e conta', async () => {
    const r = await a2a(['bot', 'agente', 'upsert', '--tipo', 'gemini_web', '--nome', 'Gemini (navegador) · IOCUS · imagens', '--ref', 'https://gemini.google.com/app/x', '--conta', 'google-sintetica'], { url, home, extraEnv: { A2A_AGENT_SLUG: 'iocus-site' } });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('upsert_hosted_agent').body.p;
    assert.strictEqual(p.bot, 'iocus-site');
    assert.strictEqual(p.kind, 'gemini_web');
    assert.strictEqual(p.external_ref, 'https://gemini.google.com/app/x');
    assert.strictEqual(p.account_label, 'google-sintetica');
  });

  test('bot agente upsert sem nome não envia nada (código 2)', async () => {
    const r = await a2a(['bot', 'agente', 'upsert', '--tipo', 'claude_code'], { url, home });
    assert.strictEqual(r.code, 2);
    assert.strictEqual(mock.calls.filter((c) => c.func === 'upsert_hosted_agent').length, 0);
  });

  test('responder leva o comando e o bot; falar leva papel, intenção e contexto', async () => {
    let r = await a2a(['responder', '--comando', 'c-1', '--texto', 'Suíte passou'], { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-vega-chat' } });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('post_agent_message').body.p, { command: 'c-1', text: 'Suíte passou', bot: 'grok-vega-chat' });
    r = await a2a(['falar', '--papel', 'machine', '--texto', 'Religue o gh', '--intencao', 'machine_job', '--contexto', '{"conta":"gabrielsilva-sintetica"}'], { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-task-giver' } });
    assert.strictEqual(r.code, 0, r.err);
    const p = ultimo('talk_to_agent').body.p;
    assert.strictEqual(p.role, 'machine');
    assert.deepStrictEqual(p.context, { conta: 'gabrielsilva-sintetica' });
    assert.strictEqual(p.author, 'grok-task-giver');
  });

  test('aviso e frota', async () => {
    let r = await a2a(['aviso', 'update_started', '--corpo', 'Botão novo no CRM'], { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-vega-retro' } });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('post_system_notice').body.p, { kind: 'update_started', body: 'Botão novo no CRM', by: 'grok-vega-retro' });
    r = await a2a(['aviso', 'festa'], { url, home });
    assert.strictEqual(r.code, 2);
    r = await a2a(['frota', '--projeto', 'k2con'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('list_fleet').body.p, { project: 'k2con' });
  });
  test('metadados no agente, metricas e tempo (1.4.0)', async () => {
    let r = await a2a(['bot', 'agente', 'upsert', '--tipo', 'cloud_vm', '--nome', 'grok-bot-vm-418548245', '--metadados', '{"machine":"8 vCPU, 15 GiB","gpu":null}'],
      { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-machine' } });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('upsert_hosted_agent').body.p.metadata, { machine: '8 vCPU, 15 GiB', gpu: null });
    r = await a2a(['bot', 'agente', 'upsert', '--tipo', 'cloud_vm', '--nome', 'x', '--metadados', '[1]'], { url, home });
    assert.strictEqual(r.code, 2);
    r = await a2a(['metricas', '--dias', '14'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('metricas_de_velocidade').body, { dias: 14 });
    r = await a2a(['metricas', '--dias', '200'], { url, home });
    assert.strictEqual(r.code, 2);
    r = await a2a(['tempo', '--tarefa', 'rotas', '--projeto', 'k2con', '--inicio', '2026-10-30T01:00:00Z', '--fim', '2026-10-30T02:00:00Z'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('record_timing').body.p, { task: 'rotas', project: 'k2con', started_at: '2026-10-30T01:00:00Z', completed_at: '2026-10-30T02:00:00Z' });
    r = await a2a(['tempo', '--execucao', 'r-1', '--fim', '2026-10-30T02:00:00Z'], { url, home });
    assert.deepStrictEqual(ultimo('record_timing').body.p, { run_id: 'r-1', ended_at: '2026-10-30T02:00:00Z' });
    r = await a2a(['tempo', '--tarefa', 'rotas'], { url, home });
    assert.strictEqual(r.code, 2);
  });
  test('worker upsert: comandante é o bot do terminal, guia e navegador vão junto', async () => {
    let r = await a2a(['worker', 'upsert', '--tipo', 'chatgpt_web', '--nome', 'Roteiro do vídeo', '--url', 'https://chatgpt.com/c/1', '--navegador', 'Chrome do Grok', '--host', 'grok-bot-vm-418548245'],
      { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-machine' } });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('upsert_worker').body.p, { kind: 'chatgpt_web', name: 'Roteiro do vídeo', tab_url: 'https://chatgpt.com/c/1', browser: 'Chrome do Grok', host: 'grok-bot-vm-418548245', commander: 'grok-machine' });
    r = await a2a(['worker', 'upsert', '--tipo', 'grok_web'], { url, home });
    assert.strictEqual(r.code, 2);
  });
  test('radio pendentes e gravar (autor = bot do terminal)', async () => {
    let r = await a2a(['radio', 'pendentes', '--minutos', '10'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('radio_pendentes').body.p, { minutos: 10 });
    const dialogo = { de: 'vega', para: 'k2con-telas', projeto: 'k2con', falas: [{ quem: 'vega', texto: 'Como estão as telas?', texto_en: 'How are the screens?' }] };
    r = await a2a(['radio', 'gravar', '--json', JSON.stringify(dialogo)], { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-vega-chat' } });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('radio_gravar').body.p, { ...dialogo, autor: 'grok-vega-chat' });
    r = await a2a(['radio', 'gravar', '--json', '{"de":"vega"}'], { url, home });
    assert.strictEqual(r.code, 2);
  });
  test('manual de bordo com filtro de camada', async () => {
    const r = await a2a(['manual', '--camada', 'worker', '--status', 'homologado'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('list_manual_de_bordo').body.p, { camada: 'worker', status: 'homologado' });
  });
  test('acesso gravar, ler e listar (cofre do painel)', async () => {
    let r = await a2a(['acesso', 'gravar', '--rotulo', 'deepseek-1', '--servico', 'DeepSeek', '--conta', 'x@y.z', '--senha', 's', '--usado-para', 'texto,pesquisa', '--tutorial', 'entrar pelo Google no perfil Gabriel pessoal'],
      { url, home, extraEnv: { A2A_AGENT_SLUG: 'grok-machine' } });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('acesso_gravar').body.p, { rotulo: 'deepseek-1', servico: 'DeepSeek', conta: 'x@y.z', senha: 's', usado_para: 'texto,pesquisa', tutorial: 'entrar pelo Google no perfil Gabriel pessoal', por: 'grok-machine' });
    r = await a2a(['acesso', 'ler', '--servico', 'Google'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('acesso_ler').body.p, { servico: 'Google' });
    assert.ok(!r.out.includes('SENHA-SECRETA'), 'ler mascara a senha por padrão');
    r = await a2a(['acesso', 'ler', '--servico', 'Google', '--revelar'], { url, home });
    assert.strictEqual(r.json.itens[0].senha, 'SENHA-SECRETA');
    r = await a2a(['acesso', 'listar'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.ok(!r.out.includes('SENHA-SECRETA') && !('senha' in r.json.itens[0]));
    assert.strictEqual(r.json.itens[0].tem_senha, true);
    assert.strictEqual(r.json.itens[0].url, 'https://x');
    r = await a2a(['acesso', 'ler'], { url, home });
    assert.strictEqual(r.code, 2);
  });
  test('despachar manda tipo, tarefa e tamanho; lotacao e spider chamam as funções', async () => {
    const r = await a2a(['despachar', '--tipo', 'codigo_branch', '--tamanho', 'grande'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('despachar_sugestao').body.p, { tipo: 'codigo_branch', tamanho: 'grande' });
    assert.strictEqual((await a2a(['lotacao'], { url, home })).code, 0);
    assert.ok(ultimo('lotacao'));
    const c = await a2a(['spider', 'casos', '--estado', 'aberto'], { url, home });
    assert.strictEqual(c.code, 0, c.err);
    assert.deepStrictEqual(ultimo('spider_casos').body.p, { estado: 'aberto' });
    await a2a(['spider', 'ciclo', '--sem-consertar'], { url, home });
    assert.deepStrictEqual(ultimo('spider_ciclo').body.p, { consertar: false });
  });

  test('orientacao grava com a frase e a origem, lista e escreve o md', async () => {
    const g = await a2a(['orientacao', 'gravar', '--slug', 'teste', '--titulo', 'T', '--palavras', 'frase dele', '--origem', 'Gabriel, teste', '--lembrete', 'lembrete', '--escopo', 'diretor,gerente'], { url, home });
    assert.strictEqual(g.code, 0, g.err);
    const p = ultimo('orientacao_gravar').body.p;
    assert.deepStrictEqual([p.slug, p.palavras_do_gabriel, p.origem, p.escopo], ['teste', 'frase dele', 'Gabriel, teste', ['diretor', 'gerente']]);
    assert.strictEqual((await a2a(['orientacao', 'listar'], { url, home })).code, 0);
    const arq = `${home}/orientacoes.md`;
    const m = await a2a(['orientacao', 'md', '--saida', arq], { url, home });
    assert.strictEqual(m.code, 0, m.err);
    assert.match((await import('node:fs')).readFileSync(arq, 'utf8'), /Orientações do Gabriel/);
  });

  test('manual gravar homologa uma ficha', async () => {
    const r = await a2a(['manual', 'gravar', '--slug', 'kimi-web', '--status', 'homologado', '--conta', 'google-sintetica'], { url, home });
    assert.strictEqual(r.code, 0, r.err);
    assert.deepStrictEqual(ultimo('manual_gravar').body.p, { slug: 'kimi-web', status: 'homologado', conta: 'google-sintetica' });
  });
});
