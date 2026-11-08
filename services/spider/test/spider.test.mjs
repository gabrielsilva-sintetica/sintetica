// Testes do Spider (node --test): analisadores, pedidos de log, ronda com RPC falso, sondas, IA e configuração. Sem rede.
import { existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregarConfig, lerSondas, lerVariavel } from '../src/config.mjs';
import { analisarDossie, erros, execucoes, fluxo, regras, repetidos, resumir, silencio } from '../src/analise.mjs';
import { escolherPedidos, pedirLogs, textoDoPedido } from '../src/pedidos.mjs';
import { executarRonda } from '../src/ronda.mjs';
import { achadosDasSondas, achadosDosRecursos, recursosDaMaquina, rodarChecagens, sondar } from '../src/sondas.mjs';
import { abrirConversa, compactar, deveRevisar, montarPedido } from '../src/ia.mjs';
import { dicaDoPlaybook } from '../src/playbook.mjs';
import { emBrasilia, minutosDesde } from '../src/util.mjs';

const AGORA = Date.parse('2026-10-30T18:00:00Z');
const minAtras = (m) => new Date(AGORA - m * 60000).toISOString();
const cfg = carregarConfig({ env: { A2A_SUPABASE_URL: 'https://x.supabase.co', A2A_SUPABASE_KEY: 'k', PAINEL_INTERNAL_KEY: 'i', SPIDER_PASTA: '/tmp/spider-teste' }, home: '/nao-existe', ler: () => null });

const dossie = () => ({
  janela: { horas: 6 },
  agentes: [
    { slug: 'task-giver', nome: 'Task Giver', camada: 'diretor', status: 'busy', ultimo_sinal: minAtras(3), ultimo_evento_em: minAtras(120), ultima_mensagem_em: minAtras(100), execucoes: { total: 5, erro: 3, bloqueadas: 0, limite: 0 }, pedidos_do_spider_24h: 0 },
    { slug: 'grok-machine', nome: 'Grok Machine', camada: 'diretor', status: 'online', ultimo_sinal: minAtras(2), ultimo_evento_em: minAtras(5), execucoes: { total: 2, erro: 0, bloqueadas: 0, limite: 2 } },
    { slug: 'vega-chat', nome: 'VEGA Chat', camada: 'diretor', status: 'online', ultimo_sinal: minAtras(1), execucoes: { total: 0, erro: 0, bloqueadas: 0, limite: 0 } },
    { slug: 'worker-x', nome: 'Worker X', camada: 'worker', status: 'busy', ultimo_sinal: minAtras(2), execucoes: { total: 0, erro: 0, bloqueadas: 0, limite: 0 } },
  ],
  erros_repetidos: [
    { agente: 'task-giver', chave: 'limit_reached na conta N', n: 12, primeira: minAtras(300), ultima: minAtras(10), exemplo: 'limit_reached na conta 2' },
    { agente: 'grok-machine', chave: 'timeout ao baixar', n: 2, primeira: minAtras(60), ultima: minAtras(10), exemplo: 'timeout ao baixar' },
  ],
  filas: [
    { alvo: 'task-giver', nome: 'Task Giver', abertos: 2, aceitos: 0, feitos: 5, falhos: 3, conclusao_p50_s: 600, conclusao_p95_s: 4200 },
    { alvo: 'vega-chat', nome: 'VEGA Chat', abertos: 1, aceitos: 0, feitos: 0, falhos: 0 },
  ],
  repetidos: [{ agente: 'grok-machine', n: 3, autor: 'vega', trecho: 'gere a peça X', ultimo_em: minAtras(5) }],
  paralelismo: [{ bot: 'vega-retro', nome: 'VEGA Retro', abertos: 4, agentes: 5, ociosos: 3, ocupados: 2 }],
  regras_suspeitas: [{ fonte: 'memoria:nota', chave: 'nota#1', titulo: 'Nota', trecho: 'é proibido rodar testes sem OK' }],
});

test('silencio: quem trabalha ou tem fila sem log vira pedido; quem mandou log há pouco não', () => {
  const a = silencio(dossie(), cfg, AGORA);
  // grok-machine mandou evento há 5 min: fora. vega-chat tem fila aberta e nenhum log: dentro.
  assert.deepEqual(a.map((x) => x.alvo).sort(), ['task-giver', 'vega-chat']);
  const tg = a.find((x) => x.alvo === 'task-giver');
  assert.equal(tg.conserto, 'pedir_log');
  assert.equal(a.find((x) => x.alvo === 'worker-x'), undefined); // busy ocioso (ver testes abaixo)
});

test('silencio: sem fila e sem trabalho, o Diretor online e quieto não entra', () => {
  const d = dossie();
  d.filas = d.filas.filter((f) => f.alvo !== 'vega-chat');
  assert.equal(silencio(d, cfg, AGORA).find((x) => x.alvo === 'vega-chat'), undefined);
});

test('silencio: busy sem run, sem comando e fila vazia (abertos=0, aceitos=0) não gera log_ausente', () => {
  const d = dossie();
  d.filas.push({ alvo: 'worker-x', abertos: 0, aceitos: 0 });
  assert.equal(silencio(d, cfg, AGORA).find((x) => x.alvo === 'worker-x'), undefined);
});

test('silencio: busy com trabalho aberto ou aceito mantém o aviso', () => {
  for (const fila of [{ abertos: 1, aceitos: 0 }, { abertos: 0, aceitos: 1 }]) {
    const d = dossie();
    d.filas.push({ alvo: 'worker-x', ...fila });
    assert.equal(silencio(d, cfg, AGORA).find((x) => x.alvo === 'worker-x')?.check, 'log_ausente');
  }
});

test('silencio: busy com run sem log mantém o aviso', () => {
  const d = dossie();
  d.agentes.find((x) => x.slug === 'worker-x').execucoes.total = 1;
  assert.equal(silencio(d, cfg, AGORA).find((x) => x.alvo === 'worker-x')?.check, 'log_ausente');
});

test('erros: n >= 3 vira achado, com dica do playbook; n >= 10 é alerta', () => {
  const a = erros(dossie());
  assert.equal(a.length, 1);
  assert.equal(a[0].gravidade, 'alerta');
  assert.equal(a[0].dica, 'limite-de-conta');
  assert.match(a[0].detalhe, /Causa provável/);
});

test('execucoes: erro >= 50%, limite e bloqueio', () => {
  const a = execucoes(dossie());
  assert.ok(a.find((x) => x.check === 'execucoes_falhando' && x.alvo === 'task-giver'));
  assert.ok(a.find((x) => x.check === 'limite_de_conta' && x.alvo === 'grok-machine'));
});

test('fluxo: fila aberta com agentes parados, cauda longa e comandos falhando', () => {
  const a = fluxo(dossie());
  const f = a.find((x) => x.check === 'fluxo_sequencial');
  assert.equal(f.gravidade, 'aviso');
  assert.match(f.detalhe, /distribuir em paralelo/);
  assert.ok(a.find((x) => x.check === 'latencia_alta'));
  assert.ok(a.find((x) => x.check === 'comandos_falhando'));
});

test('repetidos e regras sem origem', () => {
  assert.equal(repetidos(dossie())[0].gravidade, 'aviso');
  const d = dossie();
  d.regras_suspeitas.push({ fonte: 'manual:vega', chave: 'vega', titulo: 'Vega', trecho: 'executar código pesado' });
  assert.equal(regras(d).length, 1); // a ficha do Manual não entra
  const r = regras(d)[0];
  assert.equal(r.gravidade, 'info');
  assert.match(r.detalhe, /R13/);
});

test('analisarDossie ordena por gravidade e resumir conta', () => {
  const a = analisarDossie(dossie(), cfg, AGORA);
  assert.equal(a[0].gravidade, 'alerta');
  const r = resumir(a);
  assert.equal(r.total, a.length);
  assert.equal(r.alerta + r.aviso + r.info, a.length);
});

test('pedidos: respeita o intervalo por agente, o máximo por ronda e o desligamento', () => {
  const d = dossie();
  d.agentes[0].ultimo_pedido_do_spider_em = minAtras(30); // pedido há 30 min: ainda no intervalo de 120
  const achados = [{ check: 'log_ausente', conserto: 'pedir_log', alvo: 'task-giver', detalhe: 'x' }, { check: 'log_ausente', conserto: 'pedir_log', alvo: 'grok-machine', detalhe: 'y' }];
  assert.deepEqual(escolherPedidos(achados, d, cfg, AGORA).map((a) => a.alvo), ['grok-machine']);
  assert.deepEqual(escolherPedidos(achados, d, { ...cfg, pedirLogs: false }, AGORA), []);
  assert.deepEqual(escolherPedidos(achados, d, { ...cfg, pedirLogPorRonda: 1 }, AGORA).length, 1);
  assert.match(textoDoPedido(achados[0]), /em paralelo/);
});

test('pedirLogs: chama talk_to_agent com author spider; no modo seco não chama', async () => {
  const chamadas = [];
  const rpc = async (f, c) => { chamadas.push([f, c]); return { bot: 'grok-machine', command_id: 'c1' }; };
  const a = [{ check: 'log_ausente', conserto: 'pedir_log', alvo: 'task-giver', detalhe: 'd' }];
  const r = await pedirLogs(a, rpc, cfg);
  assert.equal(chamadas[0][0], 'talk_to_agent');
  assert.equal(chamadas[0][1].p.author, 'spider');
  assert.equal(chamadas[0][1].p.intent, 'ask');
  assert.equal(r[0].ok, true);
  chamadas.length = 0;
  await pedirLogs(a, rpc, { ...cfg, seco: true });
  assert.equal(chamadas.length, 0);
});

test('ronda: lê o dossiê, entrega só aviso e alerta aos casos, pede log, grava o histórico', async () => {
  const chamadas = [];
  const rpc = async (f, c) => {
    chamadas.push([f, c]);
    if (f === 'spider_logs') return dossie();
    if (f === 'spider_achar') return { casos: c.p.achados.length };
    return { ok: true };
  };
  const sondas = [{ nome: 'painel-api', url: 'u', ok: true, status: 200, ms: 120 }];
  const r = await executarRonda({ cfg, rpc, agora: AGORA, sondas });
  const nomes = chamadas.map((c) => c[0]);
  assert.ok(nomes.includes('spider_logs') && nomes.includes('spider_achar') && nomes.includes('saude_registrar') && nomes.includes('talk_to_agent'));
  const entregues = chamadas.find((c) => c[0] === 'spider_achar')[1].p.achados;
  assert.ok(entregues.every((a) => a.gravidade !== 'info'));
  assert.equal(chamadas.find((c) => c[0] === 'saude_registrar')[1].p.origem, 'spider-vps');
  assert.ok(r.resumo.alerta >= 1 && r.pedidos.length >= 1);
});

test('ronda em modo seco não grava, não pede e não entrega', async () => {
  const chamadas = [];
  const rpc = async (f) => { chamadas.push(f); return f === 'spider_logs' ? dossie() : {}; };
  await executarRonda({ cfg: { ...cfg, seco: true }, rpc, agora: AGORA, sondas: [] });
  assert.deepEqual(chamadas.filter((f) => f !== 'list_compute' && f !== 'conta_ativa_ler'), ['spider_logs']); // list_compute e conta_ativa_ler são só leitura
});

test('ronda sem a função no banco segue com sondas e avisa que falta a migration', async () => {
  const rpc = async () => { const e = new Error('404'); e.status = 404; throw e; };
  const r = await executarRonda({ cfg: { ...cfg, seco: true }, rpc, agora: AGORA, sondas: [{ nome: 'a', url: 'u', ok: false, status: 503, ms: 10 }] });
  assert.match(r.erroDossie, /migration 20261030340000/);
  assert.ok(r.achados.find((a) => a.check === 'spider_sem_logs'));
  assert.ok(r.achados.find((a) => a.check === 'servico_fora' && a.gravidade === 'alerta'));
});

test('sondas: no ar, fora e lento; recursos da máquina', async () => {
  const ok = await sondar({ nome: 'a', url: 'u' }, cfg, async () => ({ status: 200 }), (() => { let t = 0; return () => (t += 50); })());
  assert.equal(ok.ok, true);
  const fora = await sondar({ nome: 'b', url: 'u' }, cfg, async () => { throw new Error('caiu'); });
  assert.equal(fora.ok, false);
  const a = achadosDasSondas([fora, { nome: 'c', url: 'u', ok: true, ms: 5000 }]);
  assert.deepEqual(a.map((x) => x.check), ['servico_fora', 'servico_lento']);
  const so = { totalmem: () => 100, freemem: () => 3, cpus: () => [1, 2], loadavg: () => [5, 0, 0], hostname: () => 'vps', platform: () => 'linux', uptime: () => 7200 };
  const r = recursosDaMaquina(cfg, so, () => ({ blocks: 100, bavail: 5 }));
  assert.deepEqual([r.memoriaPct, r.discoPct, r.cargaPorNucleo], [97, 95, 2.5]);
  assert.deepEqual(achadosDosRecursos(r, cfg).map((x) => x.check).sort(), ['maquina_carga', 'maquina_disco', 'maquina_memoria']);
});

test('checagens: uma que quebra vira info e não derruba as outras', async () => {
  const a = await rodarChecagens([{ nome: 'boa', checar: async () => [{ gravidade: 'aviso', alvo: 'x', detalhe: 'd' }] }, { nome: 'ruim', checar: async () => { throw new Error('boom'); } }], {});
  assert.equal(a[0].check, 'checagem_boa');
  assert.equal(a[1].check, 'checagem_quebrou');
});

test('IA: pedido com os dados, hora da revisão em Brasília e chamada à painel-api', async () => {
  const p = montarPedido({ janela: { horas: 24 }, logs: { x: 1 } }, cfg);
  assert.match(p, /^MÉTODO DO GABRIEL/);
  assert.match(p, /revisão diária/);
  assert.match(p, /"logs":\{"x":1\}/);
  assert.doesNotMatch(p, /\{dados\}|\{horas\}/);
  // 18:00 UTC = 15:00 em Brasília
  assert.equal(deveRevisar({}, cfg, AGORA), true);
  assert.equal(deveRevisar({ ultimaRevisaoDia: emBrasilia(AGORA).dia }, cfg, AGORA), false);
  assert.equal(deveRevisar({}, cfg, Date.parse('2026-10-30T09:00:00Z')), false); // 06:00 em Brasília: ainda não
  assert.equal(deveRevisar({}, { ...cfg, ia: false }, AGORA), false);
  let visto;
  const id = await abrirConversa({ titulo: 'Spider: t', descricao: 'd', pedido: 'p' }, cfg, async (url, init) => { visto = { url, init }; return { ok: true, status: 201, text: async () => JSON.stringify({ thread_id: 'abc' }) }; });
  assert.equal(id, 'abc');
  assert.equal(visto.url, 'https://sintetica-painel.fly.dev/v1/interno/spider/conversa');
  assert.equal(visto.init.headers.Authorization, 'Bearer i');
  await assert.rejects(abrirConversa({ titulo: 't', pedido: 'p' }, { ...cfg, chaveInterna: undefined }), /PAINEL_INTERNAL_KEY/);
});

test('IA: o pedido nunca passa de 20 mil caracteres e o JSON continua válido', () => {
  const grande = { janela: { horas: 24 }, achados_da_aplicacao: Array.from({ length: 60 }, (_, i) => ({ check: 'x', detalhe: 'd'.repeat(300), i })),
    logs: { agentes: Array.from({ length: 60 }, (_, i) => ({ slug: 'a' + i, status: 'busy', nome: 'N'.repeat(40), eventos: { erro: 1 } })),
            mensagens: Array.from({ length: 40 }, () => ({ agente: 'a', texto: 't'.repeat(500) })), erros_repetidos: Array.from({ length: 25 }, () => ({ chave: 'c'.repeat(160), exemplo: 'e'.repeat(300) })) } };
  const c = compactar(grande);
  assert.ok(JSON.stringify(c).length <= 15_000, `compactado: ${JSON.stringify(c).length}`);
  const p = montarPedido(grande, cfg);
  assert.ok(p.length < 20_000, `pedido: ${p.length}`);
  assert.doesNotThrow(() => JSON.parse(p.slice(p.indexOf('{"janela"'))));
});

test('config: lê do ambiente, depois dos arquivos; sondas extras; padrões', () => {
  assert.equal(lerVariavel('X', { env: { X: 'a' }, home: '/h', ler: () => null }), 'a');
  assert.equal(lerVariavel('X', { env: {}, home: '/h', ler: (arq) => (arq.endsWith('env') && arq.includes('.spider') ? 'X="b"\n' : null) }), 'b');
  assert.deepEqual(lerSondas('a=http://a, b=http://b'), [{ nome: 'a', url: 'http://a' }, { nome: 'b', url: 'http://b' }]);
  assert.equal(cfg.rondaMin, 5);
  assert.equal(cfg.pedirLogMin, 120);
  assert.deepEqual(cfg.pedirLogCamadas, ['diretor']);
  assert.ok(cfg.sondas.find((s) => s.nome === 'supabase'));
  assert.equal(carregarConfig({ env: { SPIDER_RONDA_MIN: '2', SPIDER_SECO: 'on' }, home: '/h', ler: () => null }).rondaMin, 2);
});

test('playbook e utilidades', () => {
  assert.equal(dicaDoPlaybook('erro 42501 permission denied for table events').nome, 'permissao-banco');
  assert.equal(dicaDoPlaybook('tudo certo'), null);
  assert.equal(Math.round(minutosDesde(minAtras(30), AGORA)), 30);
  assert.equal(minutosDesde(null), null);
});

// ---- capacidade das máquinas (31/10/2026): delegar tarefa pesada onde há folga
import { achadosDeCapacidade, argsDoScript, delegarAoColab, escolherDestino, folgaDaMaquina, TAREFAS_PESADAS, tipoDeConstruir } from '../src/capacidade.mjs';
const maq = (extra = {}) => ({ host: 'srv2113244', nucleos: 4, memoriaPct: 40, cargaPorNucleo: 0.3, discoPct: 30, ...extra });
const colab = { vms: [{ kind: 'colab', slug: 'colab-t4', status: 'idle' }, { kind: 'cloud_vm', slug: 'grok-vm', status: 'online' }] };

test('capacidade: VPS com folga recebe o build; sem folga vai para o Colab livre; sem nada, adia', () => {
  assert.equal(escolherDestino('build-app-windows', { maquina: maq() }, cfg).destino, 'vps');
  assert.equal(escolherDestino('build-app-windows', { maquina: maq({ cargaPorNucleo: 2.1 }), compute: colab }, cfg).destino, 'colab:colab-t4');
  assert.equal(escolherDestino('build-app-windows', { maquina: maq({ memoriaPct: 91 }) }, cfg).destino, 'adiar');
  assert.equal(escolherDestino('nao-existe', { maquina: maq() }, cfg).destino, 'desconhecida');
});

test('capacidade: achado só quando a VPS está sem folga, e sugere o Colab', () => {
  assert.equal(folgaDaMaquina(maq(), cfg).lotada, false);
  assert.deepEqual(achadosDeCapacidade(maq(), cfg), []);
  const a = achadosDeCapacidade(maq({ cargaPorNucleo: 1.8 }), cfg, colab);
  assert.equal(a.length, 1);
  assert.equal(a[0].check, 'capacidade_delegar');
  assert.match(a[0].detalhe, /colab-t4/);
});

test('capacidade: sem folga na VPS, o build vai ao Grok com a VM do Colab como foco (machine_job)', async () => {
  const d = escolherDestino('build-app-windows', { maquina: maq({ cargaPorNucleo: 2.1 }), compute: colab }, cfg);
  const chamadas = [];
  await delegarAoColab(async (f, corpo) => { chamadas.push([f, corpo]); return { command_id: 'c1' }; }, d);
  assert.equal(chamadas.length, 1);
  assert.equal(chamadas[0][0], 'talk_to_agent');
  assert.equal(chamadas[0][1].p.agent, 'colab-t4');
  assert.equal(chamadas[0][1].p.intent, 'machine_job');
  assert.match(chamadas[0][1].p.text, /construir-app\.sh --colab/);
});

test('construir-app android: tipo, script do APK e escolha VPS/Colab/adiar iguais ao do Windows', async () => {
  assert.equal(tipoDeConstruir([]), 'build-app-windows');
  assert.equal(tipoDeConstruir(['--agora']), 'build-app-windows');
  assert.equal(tipoDeConstruir(['android', '--agora']), 'build-app-android');
  const t = TAREFAS_PESADAS.find((x) => x.tipo === 'build-app-android');
  assert.ok(existsSync(new URL(`../${t.script}`, import.meta.url)), 'o script do APK existe');
  assert.deepEqual(argsDoScript(t, ['android', '--colab', '--forcar']), ['--forcar']);
  assert.deepEqual(argsDoScript(TAREFAS_PESADAS[0], ['--colab', '--forcar']), ['--colab']);
  assert.equal(escolherDestino('build-app-android', { maquina: maq() }, cfg).destino, 'vps');
  assert.equal(escolherDestino('build-app-android', { maquina: maq({ cargaPorNucleo: 2.1 }), compute: colab }, cfg).destino, 'colab:colab-t4');
  assert.equal(escolherDestino('build-app-android', { maquina: maq({ memoriaPct: 91 }) }, cfg).destino, 'adiar');
  assert.equal(escolherDestino(tipoDeConstruir(['ios']), { maquina: maq() }, cfg).destino, 'desconhecida');
  const chamadas = [];
  await delegarAoColab(async (f, corpo) => { chamadas.push([f, corpo]); return {}; }, escolherDestino('build-app-android', { maquina: maq({ cargaPorNucleo: 2.1 }), compute: colab }, cfg));
  assert.match(chamadas[0][1].p.text, /bash scripts\/android\/vps-publicar\.sh/);
  assert.doesNotMatch(chamadas[0][1].p.text, /--colab/);
});

test('playbook: máquina sem folga aponta a delegação', () => {
  assert.equal(dicaDoPlaybook('capacidade_delegar srv sem folga')?.nome, 'maquina-sem-folga');
});

import { analisarPelaApi, custoDaResposta, revisaoDiaria } from '../src/ia.mjs';
import { problemasDaContaNova } from '../src/config.mjs';

test('Spider na API nova: custo pela tabela do agente e análise direta, sem passar pelo Vega', async () => {
  // Sonnet 5.5: 2 US$ entrada, 10 saída, 4 escrita 1 h, 0,2 leitura de cache (por milhão de tokens)
  const c = custoDaResposta('claude-sonnet-5-5', { input_tokens: 1_000_000, output_tokens: 100_000, cache_creation_input_tokens: 500_000, cache_read_input_tokens: 1_000_000 });
  assert.equal(Math.round(c * 1000) / 1000, 5.2);
  assert.ok(custoDaResposta('modelo-novo', { input_tokens: 1000 }) > 0); // modelo desconhecido cai na tabela do Sonnet

  const chamadas = [];
  const fetchFalso = async (url, init) => {
    chamadas.push({ url, init });
    return { ok: true, status: 200, json: async () => ({ model: 'claude-sonnet-5-5', content: [{ type: 'text', text: 'Revisão pronta.' }], usage: { input_tokens: 100, output_tokens: 20 } }) };
  };
  const cfg = { apiChave: 'sk-ant-teste', apiModelo: 'claude-sonnet-5-5' };
  const a = await analisarPelaApi({ pedido: 'analise', cfg, fetchImpl: fetchFalso });
  assert.equal(a.texto, 'Revisão pronta.');
  assert.equal(chamadas[0].url, 'https://api.anthropic.com/v1/messages');
  assert.equal(chamadas[0].init.headers['x-api-key'], 'sk-ant-teste');
  assert.ok(!chamadas[0].url.includes('/spider/conversa'), 'não passa pelo Vega');
});

test('revisão diária com chave da API registra a execução e não abre conversa; sem chave segue pela fila', async () => {
  const gravadas = [];
  const rpc = async (nome, args) => { if (nome === 'spider_execucao_registrar') { gravadas.push(args.p); return {}; } return nome === 'spider_logs' ? { janela: { horas: 24 } } : {}; };
  const urls = [];
  const fetchFalso = async (url) => { urls.push(url); return { ok: true, status: 200, json: async () => ({ model: 'claude-sonnet-5-5', content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 10, output_tokens: 5 } }) }; };
  const cfg = { apiChave: 'sk-ant-teste', apiModelo: 'claude-sonnet-5-5', seco: false, pasta: process.env.TMPDIR || '/tmp', ia: true, revisaoHora: '07:15', painelApi: 'http://x', chaveInterna: 'k' };
  const r = await revisaoDiaria({ rpc, cfg, achadosRecentes: [], fetchImpl: fetchFalso });
  assert.equal(r.api, true);
  assert.deepEqual(urls, ['https://api.anthropic.com/v1/messages']);
  assert.equal(gravadas[0]?.tipo, 'revisao');
  assert.ok(gravadas[0].custo_equivalente_usd > 0);
  assert.equal(gravadas[0].conta, 'spider', 'a execução vai marcada com a conta spider (llm_usage.conta)');
});

test('Spider na API nova: esforço médio, teto de saída e resposta vazia vira erro', async () => {
  let corpoEnviado = null;
  const f = (texto) => async (_u, init) => { corpoEnviado = JSON.parse(init.body); return { ok: true, status: 200, json: async () => ({ model: 'claude-sonnet-5-5', stop_reason: 'max_tokens', content: texto ? [{ type: 'text', text: texto }] : [{ type: 'thinking', thinking: '...' }], usage: {} }) }; };
  const cfg = { apiChave: 'k', apiModelo: 'claude-sonnet-5-5', apiEsforco: 'medium' };
  await analisarPelaApi({ pedido: 'x', cfg, fetchImpl: f('ok') });
  assert.deepEqual(corpoEnviado.output_config, { effort: 'medium' });
  assert.ok(corpoEnviado.max_tokens >= 16000);
  await assert.rejects(() => analisarPelaApi({ pedido: 'x', cfg, fetchImpl: f('') }), /sem texto/);
});

test('trava SPIDER_EXIGE_CONTA_VEGA=1: sem chave nova ou com a chave da Distilla o Spider não sobe, e a revisão não cai no Vega', async () => {
  const env = (extra) => ({ A2A_SUPABASE_URL: 'https://x.supabase.co', A2A_SUPABASE_KEY: 'k', SPIDER_PASTA: '/tmp/spider-teste', ...extra });
  const cfgDe = (extra) => carregarConfig({ env: env(extra), home: '/nao-existe', ler: () => null });
  assert.deepEqual(problemasDaContaNova(cfgDe({})), []); // trava desligada: nada muda
  assert.match(problemasDaContaNova(cfgDe({ SPIDER_EXIGE_CONTA_VEGA: '1' }))[0], /ANTHROPIC_API_KEY_SPIDER está ausente/);
  assert.match(problemasDaContaNova(cfgDe({ SPIDER_EXIGE_CONTA_VEGA: '1', ANTHROPIC_API_KEY_SPIDER: 'mesma', ANTHROPIC_API_KEY: 'mesma' }))[0], /igual à chave da Distilla/);
  assert.deepEqual(problemasDaContaNova(cfgDe({ SPIDER_EXIGE_CONTA_VEGA: '1', ANTHROPIC_API_KEY_SPIDER: 'nova', ANTHROPIC_API_KEY: 'outra' })), []);
  // a revisão diária falha alto em vez de abrir conversa no Vega
  const urls = [];
  const rpc = async (nome) => (nome === 'spider_logs' ? { janela: { horas: 24 } } : {});
  const cfg = { ...cfgDe({ SPIDER_EXIGE_CONTA_VEGA: '1' }), seco: false, ia: true };
  await assert.rejects(() => revisaoDiaria({ rpc, cfg, fetchImpl: async (u) => { urls.push(u); return { ok: true, status: 200, text: async () => '{}' }; } }), /SPIDER_EXIGE_CONTA_VEGA/);
  assert.deepEqual(urls, [], 'nenhuma requisição saiu');
});
