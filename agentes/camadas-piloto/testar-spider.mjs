// Testa o Spider gerenciado (Sonnet 5.5 baixo, conselheiro Opus) com execuções reais muito simples e baratas, e o Spider
// no time do VEGA (v6). Grava em resultados-spider.json: eventos, chamadas MCP (com o custo que o Atlas devolve), uso e custo.
// Uso: node testar-spider.mjs [nome-da-sessão]
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const estado = JSON.parse(fs.readFileSync(new URL('./estado.json', import.meta.url), 'utf8'));
const so = process.argv[2];

const MEMORIA = {
  vega: { id: estado.memoria, instrucoes: 'Memória fixa do VEGA: quem é quem, contas e decisões. Consulte antes de responder sobre pessoas, contas ou decisões.' },
  spider: { id: estado.memoria_spider, instrucoes: 'Memória fixa do Spider: quem é quem, onde roda cada peça, contas (só rótulos), modelos e decisões.' },
};
const AGENTE = {
  vega: { id: estado.agente, version: estado.versao },
  spider: { id: estado.spider, version: estado.spider_versao },
};

const SESSOES = [
  { nome: 'S1-conta-sem-credito', agente: 'spider', turnos: ['Qual conta do Grok está sem créditos, desde quando o painel sabe e quando volta? Qual é a conta ativa hoje da camada diretor/grok?'] },
  { nome: 'S2-fila-parada', agente: 'spider', turnos: ['Qual é o pedido parado mais antigo da fila da VPS (estado fila ou rodando)? Id, agente, título, há quanto tempo e o último batimento.'] },
  { nome: 'S3-custo-fora', agente: 'spider', turnos: ['Nas últimas 24 horas, qual foi a chamada em llm_usage mais fora do padrão do próprio purpose (custo comparado com a mediana do mesmo purpose)? Só a pior, com id, purpose, modelo, custo, mediana e a causa provável.'] },
  { nome: 'S4-vega-chama-spider', agente: 'vega', turnos: ['Spider, alguma conta de IA está sem crédito ou desativada agora? Me diz qual e quando volta.'] },
];

async function turno(sessaoId, texto, registro) {
  const t0 = Date.now();
  const stream = await cliente.beta.sessions.events.stream(sessaoId);
  await cliente.beta.sessions.events.send(sessaoId, { events: [{ type: 'user.message', content: [{ type: 'text', text: texto }] }] });
  const r = { pergunta: texto, resposta: '', mcp: [], ferramentas_locais: [], fios: [], mensagens_entre_fios: [], requisicoes: 0, eventos: {}, parada: null };
  const filhosAtivos = new Set();
  const usos = new Map();
  for await (const ev of stream) {
    r.eventos[ev.type] = (r.eventos[ev.type] ?? 0) + 1;
    if (ev.type === 'agent.message') r.resposta += ev.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    else if (ev.type === 'agent.tool_use') r.ferramentas_locais.push({ nome: ev.name, entrada: ev.input });
    else if (ev.type === 'agent.mcp_tool_use') usos.set(ev.id, { nome: ev.name, servidor: ev.mcp_server_name, entrada: ev.input, permissao: ev.evaluated_permission });
    else if (ev.type === 'agent.mcp_tool_result') {
      const texto = (ev.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('');
      let saida; try { saida = JSON.parse(texto); } catch { saida = texto.slice(0, 1500); }
      r.mcp.push({ ...(usos.get(ev.mcp_tool_use_id) ?? {}), erro: ev.is_error, saida });
    } else if (ev.type === 'span.model_request_end') r.requisicoes++;
    else if (ev.type === 'session.thread_created') r.fios.push({ fio: ev.session_thread_id, agente: ev.agent_name });
    else if (ev.type === 'session.thread_status_running') filhosAtivos.add(ev.session_thread_id);
    else if (ev.type === 'session.thread_status_idle' || ev.type === 'session.thread_status_terminated') filhosAtivos.delete(ev.session_thread_id);
    else if (ev.type === 'agent.thread_message_sent' || ev.type === 'agent.thread_message_received')
      r.mensagens_entre_fios.push({ tipo: ev.type, com: ev.to_agent_name ?? ev.from_agent_name, texto: (ev.content ?? []).map((b) => b.text ?? '').join('').slice(0, 1500) });
    else if (ev.type === 'session.status_idle') {
      r.parada = ev.stop_reason?.type;
      if (r.parada === 'requires_action') { r.erro = 'requires_action inesperado'; break; }
      if (filhosAtivos.size === 0) break;
    } else if (ev.type === 'session.status_terminated') { r.parada = 'terminated'; break; }
    else if (ev.type === 'session.error' || ev.type?.endsWith('.error')) (r.erros ??= []).push(ev);
  }
  r.segundos = (Date.now() - t0) / 1000;
  r.custo_atlas_usd = r.mcp.reduce((s, m) => s + (m.saida?.atlas?.custo_usd ?? 0), 0);
  registro.turnos.push(r);
}

const resultados = fs.existsSync('resultados-spider.json') ? JSON.parse(fs.readFileSync('resultados-spider.json', 'utf8')) : {};
for (const s of SESSOES) {
  if (so && s.nome !== so) continue;
  const t0 = Date.now();
  const agente = AGENTE[s.agente];
  const sessao = await cliente.beta.sessions.create({
    agent: { type: 'agent', ...agente },
    environment_id: estado.ambiente_mcp,
    vault_ids: [estado.cofre_atlas],
    title: `Spider gerenciado: ${s.nome}`,
    budget: { type: 'limit', max_list_cost: { amount: '50', currency: 'USD' } }, // amount em centavos: US$0,50
    resources: [{ type: 'memory_store', memory_store_id: MEMORIA[s.agente].id, access: 'read_only', instructions: MEMORIA[s.agente].instrucoes }],
  });
  const registro = { sessao: sessao.id, agente: s.agente, criar_segundos: (Date.now() - t0) / 1000, turnos: [] };
  for (const t of s.turnos) {
    try { await turno(sessao.id, t, registro); } catch (e) { registro.turnos.push({ pergunta: t, erro: String(e.message ?? e).slice(0, 600) }); }
  }
  const fim = await cliente.beta.sessions.retrieve(sessao.id);
  registro.uso_da_sessao = fim.usage;
  registro.estado = fim.status;
  registro.custo_atlas_usd = registro.turnos.reduce((x, t) => x + (t.custo_atlas_usd ?? 0), 0);
  resultados[s.nome] = registro;
  fs.writeFileSync('resultados-spider.json', JSON.stringify(resultados, null, 2));
  console.log(`${s.nome}: ${fim.status} | sessão ${JSON.stringify(fim.usage?.list_cost)} | Atlas US$${registro.custo_atlas_usd.toFixed(5)} | ${registro.turnos.map((x) => `${Math.round(x.segundos ?? 0)}s/${x.parada ?? x.erro}/mcp${x.mcp?.length ?? 0}`).join(', ')}`);
}
