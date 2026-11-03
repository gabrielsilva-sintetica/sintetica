// Ouvinte da fila: acorda o bot do comando novo uma vez por passo, redesperta o que ficou parado, mede a entrega e
// monta o despertar com aspas seguras.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Ouvinte, PADRAO, chamarWebhook, despertarDo, diretorDoBot, leitorDeWebhooks, montarDespertar, rodarDespertar } from '../src/ouvinte.js';

function montar(filas, cfg = {}) {
  let t = 0;
  const despertados = [];
  const anotados = [];
  const o = new Ouvinte({
    cfg: { ...PADRAO, ...cfg },
    agora: () => t,
    espiar: async () => filas.shift() ?? [],
    anotar: (c) => anotados.push(c.id),
    despertar: async (c) => (despertados.push(`${c.agent}:${c.id}`), { ok: true, codigo: 0, saida: '' }),
  });
  return { o, despertados, anotados, avancar: (ms) => { t += ms; } };
}

const cmd = (id, agent) => ({ id, agent, intent: 'message', agent_ref: `grokbot://app/v1/agent?id=${agent}` });

describe('ouvinte da fila', () => {
  it('comando novo: anota e acorda o bot uma vez, mesmo com dois comandos dele', async () => {
    const { o, despertados, anotados } = montar([[cmd('a', 'grok-machine'), cmd('b', 'grok-machine'), cmd('c', 'grok-vega-chat')]]);
    const r = await o.passo();
    assert.equal(r.novos, 3);
    assert.deepEqual(anotados, ['a', 'b', 'c']);
    assert.deepEqual(despertados, ['grok-machine:a', 'grok-vega-chat:c']);
  });

  it('parado além do prazo: desperta de novo, até o máximo; saiu da fila: conta a entrega e o tempo', async () => {
    const fila = [cmd('a', 'grok-machine')];
    const { o, despertados, avancar } = montar([fila, fila, fila, fila, fila, []], { redespertar_min: 2, max_despertares: 3 });
    await o.passo(); // 1º despertar
    avancar(60_000);
    await o.passo(); // dentro do prazo: nada
    avancar(60_000);
    await o.passo(); // 2º
    avancar(120_000);
    await o.passo(); // 3º
    avancar(120_000);
    await o.passo(); // já no máximo
    assert.equal(despertados.length, 3);
    avancar(5_000);
    const r = await o.passo();
    assert.equal(r.entregues, 1);
    const b = o.batimento();
    assert.equal(b.pendentes, 0);
    assert.equal(b.entregues_24h, 1);
    assert.equal(b.tempo_mediano_s, 365);
  });

  it('fila fora do ar: não quebra e o batimento avisa', async () => {
    const o = new Ouvinte({
      cfg: PADRAO,
      espiar: async () => { throw new Error('sem rede'); },
      anotar: () => {},
      despertar: async () => ({ ok: true }),
    });
    await o.passo();
    assert.equal(o.batimento().fila_ok, false);
    assert.equal(o.batimento().erro, 'sem rede');
  });

  it('fila de volta: o batimento zera o erro (o painel mescla o metadata e o erro antigo ficaria para sempre)', async () => {
    let falha = true;
    const o = new Ouvinte({
      cfg: PADRAO,
      espiar: async () => { if (falha) throw new Error('fetch failed'); return []; },
      anotar: () => {},
      despertar: async () => ({ ok: true }),
    });
    await o.passo();
    assert.equal(o.batimento().erro, 'fetch failed');
    falha = false;
    await o.passo();
    const b = o.batimento();
    assert.equal(b.fila_ok, true);
    assert.equal(b.erro, null);
  });

  it('webhook da rotina pelo cofre: lê webhook-ciclo-<slug>, chama com a chave e guarda por 5 min', async () => {
    let leituras = 0;
    const ler = leitorDeWebhooks(async ({ rotulo }) => {
      leituras++;
      return rotulo === 'webhook-ciclo-grok-machine' ? { itens: [{ rotulo, url: 'https://exemplo/hook', senha: 'k123' }] } : { itens: [] };
    });
    const w = await ler('grok-machine');
    assert.deepEqual(w, { url: 'https://exemplo/hook', chave: 'k123', cabecalho: null });
    await ler('grok-machine');
    assert.equal(leituras, 1, 'segunda leitura vem do cache');
    assert.equal(await ler('grok-vega-chat'), null);
    const chamadas = [];
    const r = await chamarWebhook(w, { id: 'c1', agent: 'grok-machine', intent: 'message', resumo: 'oi' }, async (url, init) => {
      chamadas.push({ url, init });
      return { ok: true, status: 200 };
    });
    assert.equal(r.ok, true);
    assert.equal(chamadas[0].init.headers.Authorization, 'Bearer k123');
    assert.equal(JSON.parse(chamadas[0].init.body).comando, 'c1');
    const comCabecalho = await chamarWebhook({ url: 'https://x', chave: 'z', cabecalho: 'X-Grok-Key' }, { id: 'c2', agent: 'a' }, async (_u, init) => {
      assert.equal(init.headers['X-Grok-Key'], 'z');
      return { ok: false, status: 401 };
    });
    assert.equal(comCabecalho.ok, false);
  });

  it('bot sem webhook próprio: o diretor dele acorda e repassa (tarefa -> Task Giver, resto -> Grok Machine)', async () => {
    assert.equal(diretorDoBot({ role: 'task_bot' }), 'grok-task-giver');
    assert.equal(diretorDoBot({ role: 'legacy' }), 'grok-machine');
    assert.equal(diretorDoBot({ role: 'vega_chat' }), null);
    let corpo = null;
    await chamarWebhook({ url: 'https://x', chave: 'k' }, { id: 'c9', agent: 'k2con-api', repassarPara: 'k2con-api' }, async (_u, init) => {
      corpo = JSON.parse(init.body);
      return { ok: true, status: 200 };
    });
    assert.equal(corpo.repassar_para, 'k2con-api');
  });

  it('despertar: o do bot vence o geral, placeholders com aspas e o comando nas variáveis', async () => {
    const cfg = { despertar: 'geral {agente}', por_bot: { 'grok-machine': 'só dele' } };
    assert.equal(despertarDo(cfg, 'grok-machine'), 'só dele');
    assert.equal(despertarDo(cfg, 'outro'), 'geral {agente}');
    assert.equal(montarDespertar('abrir {ref} {agente}', { agent: "o'bot", agent_ref: 'grokbot://x?id=1' }), `abrir 'grokbot://x?id=1' 'o'\\''bot'`);
    const r = await rodarDespertar('node -e "process.stdout.write(process.env.A2A_CMD_AGENTE + \' \' + process.env.A2A_CMD_RESUMO)"', { id: '1', agent: 'grok-machine', resumo: 'oi' });
    assert.equal(r.ok, true);
    assert.equal(r.saida, 'grok-machine oi');
  });
});
