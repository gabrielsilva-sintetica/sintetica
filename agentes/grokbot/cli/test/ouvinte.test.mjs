// Ouvinte da fila: acorda o bot do comando novo uma vez por passo, redesperta o que ficou parado, mede a entrega e
// monta o despertar com aspas seguras.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Ouvinte, PADRAO, despertarDo, montarDespertar, rodarDespertar } from '../src/ouvinte.js';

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
