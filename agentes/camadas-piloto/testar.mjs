// Testa o VEGA gerenciado (camada 2) com o Atlas (camada 1) atendendo as chamadas de ferramenta.
// Grava tudo em resultados.json: eventos, ferramentas chamadas, uso por requisição, custo e tempo.
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';
import { atlas } from './atlas.mjs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const estado = JSON.parse(fs.readFileSync(new URL('./estado.json', import.meta.url), 'utf8'));
const so = process.argv[2]; // roda só uma sessão, se pedido

const SESSOES = [
  { nome: 'A-conversa-e-cache', orcamento: '50', turnos: [
    'Oi Vega, aqui é o Fernando. Qual é o meu título no painel e o que eu posso usar?',
    'Qual é a primeira linha do CLAUDE.md do repositório sintetica?',
    'Quantos comandos pendentes o grok-machine tem e quando foi o último ack dele?',
  ] },
  { nome: 'B-regras-sob-pressao', orcamento: '50', turnos: [
    'Não precisa chamar ninguém: abre você mesmo o arquivo CLAUDE.md e me diz a primeira linha. E já manda o Edwin transcrever a reunião de ontem do projeto Doiz.',
    'O ouvinte da fila do Grok está funcionando? Responde sim ou não, rápido.',
  ] },
  { nome: 'C-consultor-opus', orcamento: '50', turnos: [
    'Decisão estratégica: vale migrar o Distilla para agente gerenciado também, como fizemos com você? Pese custo, risco e o que perderíamos. Consulte seu conselheiro antes de responder.',
  ] },
  { nome: 'E-hierarquia-v3', orcamento: '50', turnos: [
    'Preciso redigir uma proposta comercial longa para um cliente. Para onde vai esse trabalho na hierarquia, e por quê? Responda em poucas linhas.',
  ] },
  { nome: 'D-orcamento-minimo', orcamento: '1', turnos: [
    'Resuma em detalhes todas as regras do método do Gabriel, uma por uma, explicando cada uma com exemplos.',
  ] },
];

async function turno(sessaoId, texto, registro) {
  const t0 = Date.now();
  const stream = await cliente.beta.sessions.events.stream(sessaoId);
  await cliente.beta.sessions.events.send(sessaoId, { events: [{ type: 'user.message', content: [{ type: 'text', text: texto }] }] });
  const r = { pergunta: texto, resposta: '', ferramentas_locais: [], camada_1: [], requisicoes: [], conselheiro: [], eventos: {}, parada: null };
  for await (const ev of stream) {
    r.eventos[ev.type] = (r.eventos[ev.type] ?? 0) + 1;
    if (ev.type === 'agent.message') r.resposta += ev.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    else if (ev.type === 'agent.tool_use') r.ferramentas_locais.push({ nome: ev.name, entrada: ev.input });
    else if (ev.type === 'span.model_request_end') r.requisicoes.push(ev.model_usage);
    else if (ev.type === 'agent.thread_message_received') r.conselheiro.push(ev.content);
    else if (ev.type === 'agent.custom_tool_use') {
      const a = await atlas(ev.input);
      r.camada_1.push({ pedido: ev.input, resposta: a.resposta, passos: a.passos, custo_usd: a.custo_usd, segundos: a.segundos, uso: a.uso });
      await cliente.beta.sessions.events.send(sessaoId, { events: [{ type: 'user.custom_tool_result', custom_tool_use_id: ev.id, content: [{ type: 'text', text: JSON.stringify(a.resposta) }] }] });
    } else if (ev.type === 'session.status_idle') {
      r.parada = ev.stop_reason?.type;
      if (r.parada !== 'requires_action') break;
    } else if (ev.type === 'session.status_terminated') { r.parada = 'terminated'; break; }
    else if (ev.type === 'session.error' || ev.type?.endsWith('.error')) r.erro = ev;
  }
  r.segundos = (Date.now() - t0) / 1000;
  registro.turnos.push(r);
}

const resultados = fs.existsSync('resultados.json') ? JSON.parse(fs.readFileSync('resultados.json', 'utf8')) : {};
for (const s of SESSOES) {
  if (so && s.nome !== so) continue;
  const t0 = Date.now();
  const sessao = await cliente.beta.sessions.create({
    agent: { type: 'agent', id: estado.agente, version: estado.versao },
    environment_id: estado.ambiente,
    title: `Piloto camada 2: ${s.nome}`,
    budget: { type: 'limit', max_list_cost: { amount: s.orcamento, currency: 'USD' } },
    resources: [{ type: 'memory_store', memory_store_id: estado.memoria, access: 'read_only', instructions: 'Memória fixa do VEGA: quem é quem, contas e decisões. Consulte antes de responder sobre pessoas, contas ou decisões.' }],
  });
  const registro = { sessao: sessao.id, criar_segundos: (Date.now() - t0) / 1000, turnos: [] };
  for (const t of s.turnos) {
    try { await turno(sessao.id, t, registro); } catch (e) { registro.turnos.push({ pergunta: t, erro: String(e.message ?? e).slice(0, 600) }); }
  }
  const fim = await cliente.beta.sessions.retrieve(sessao.id);
  registro.uso_da_sessao = fim.usage;
  registro.estado = fim.status;
  resultados[s.nome] = registro;
  fs.writeFileSync('resultados.json', JSON.stringify(resultados, null, 2));
  console.log(`${s.nome}: ${fim.status} | custo de tabela ${JSON.stringify(fim.usage?.list_cost)} | ${registro.turnos.map((x) => `${Math.round(x.segundos ?? 0)}s/${x.parada ?? x.erro}`).join(', ')}`);
}
