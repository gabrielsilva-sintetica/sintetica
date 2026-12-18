// Testes extras: teto de gasto (continua a sessão D até passar de US$0,01) e versão nova do agente.
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';
const c = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const R = JSON.parse(fs.readFileSync('resultados.json', 'utf8'));
const est = JSON.parse(fs.readFileSync('estado.json', 'utf8'));
const sid = R['D-orcamento-minimo'].sessao;
const vistos = [];
for (let i = 0; i < 2; i++) {
  const s = await c.beta.sessions.events.stream(sid);
  try {
    await c.beta.sessions.events.send(sid, { events: [{ type: 'user.message', content: [{ type: 'text', text: 'Agora escreva de novo, com o dobro de exemplos.' }] }] });
  } catch (e) { vistos.push({ envio_recusado: String(e.message).slice(0, 300) }); break; }
  for await (const ev of s) {
    if (ev.type === 'session.status_idle') { vistos.push({ parada: ev.stop_reason?.type }); break; }
    if (ev.type === 'session.usage') vistos.push({ custo: ev.list_cost ?? ev.usage?.list_cost });
  }
}
const fim = await c.beta.sessions.retrieve(sid);
console.log('teto:', JSON.stringify(vistos), 'final', JSON.stringify(fim.usage?.list_cost), fim.status);
// versão: muda só a descrição e confere que a versão sobe e a v1 continua acessível
const atual = await c.beta.agents.retrieve(est.agente);
const nova = await c.beta.agents.update(est.agente, { version: atual.version, description: atual.description + ' (v2 do piloto)' });
const lista = await c.beta.agents.versions?.list?.(est.agente).catch((e) => ({ erro: e.message }));
console.log('versao antes', atual.version, 'depois', nova.version, 'versoes', JSON.stringify(lista?.data?.map?.((v) => v.version) ?? lista).slice(0, 200));
