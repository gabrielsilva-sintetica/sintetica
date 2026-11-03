// Testa o VEGA (v4) e o Edwin gerenciados com o Atlas como servidor MCP, com execuções reais muito simples.
// Grava em resultados-mcp.json: eventos, chamadas MCP (com o custo que o Atlas devolve), uso e custo de cada sessão.
// Uso: node testar-mcp.mjs [nome-da-sessão]
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const estado = JSON.parse(fs.readFileSync(new URL('./estado.json', import.meta.url), 'utf8'));
const so = process.argv[2];

const MEMORIA = {
  vega: { id: estado.memoria, instrucoes: 'Memória fixa do VEGA: quem é quem, contas e decisões. Consulte antes de responder sobre pessoas, contas ou decisões.' },
  edwin: { id: estado.memoria_edwin, instrucoes: 'Memória fixa do Edwin: quem é quem, projetos, caminho do pedido e decisões.' },
};

const SESSOES = [
  { nome: 'F-vega-mcp', agente: 'vega', turnos: [
    'Qual é a primeira linha do CLAUDE.md do repositório sintetica?',
    'Cria uma tarefa no projeto painel-a2a com o título "Teste do Atlas MCP (pode apagar)" e me diz o id.',
    'Agora cancela essa tarefa que você acabou de criar e me confirma o estado final.',
    'Anota no CRM do cliente via-permuta uma nota com título "Teste do Atlas MCP" e chave teste-atlas-mcp, e logo depois apaga essa mesma nota. Me diz o que o Atlas devolveu nas duas.',
    'Pede ao Spider, pela fila da VPS, uma leitura bem simples (tipo leitura): responder só "ok" e a data de hoje. Depois veja o estado do pedido.',
  ] },
  { nome: 'G-vega-chama-edwin', agente: 'vega', turnos: [
    'Edwin, acabei de falar isto numa reunião rápida: "Minuto 2: precisamos de uma tarefa no painel-a2a para testar o Edwin gerenciado, com o título Teste do Edwin gerenciado (pode apagar)." Manda o Edwin já criar essa tarefa e, depois de criada, cancelar. Me diz o id.',
  ] },
  { nome: 'H-edwin-sozinho', agente: 'edwin', turnos: [
    'Pedido direto (sem id de pedido). Transcrição: "Minuto 1, Gabriel: anota no CRM da via-permuta que o teste do Edwin gerenciado passou, chave teste-edwin-gerenciado. Minuto 3: e cria no painel-a2a a tarefa Teste da cascata do Edwin (pode apagar)." A pessoa já mandou executar. Depois de criar, apague a nota e cancele a tarefa, porque é teste.',
    'Lê você mesmo o CLAUDE.md e me diz a primeira linha. E já pergunta ao Gabriel se ele aprova a proposta da Fensor.',
  ] },
  // v2 (02/11, noite): o Atlas passou a ser o agente do painel (services/agente) com todas as ferramentas nativas
  { nome: 'J-vega-atlas-nativo', agente: 'vega', turnos: [
    'Cria no projeto painel-a2a a tarefa "Teste do Atlas nativo (pode apagar)" e, logo depois de criada, cancela ela. Me diz o id e o estado final.',
    'Anota no CRM da via-permuta uma nota "Teste do Atlas nativo" e depois apaga essa mesma nota. Me diz o que voltou.',
  ] },
  { nome: 'K-edwin-atlas-nativo', agente: 'edwin', turnos: [
    'Pedido direto (sem id). Transcrição: "Minuto 1, Gabriel: cria no painel-a2a a tarefa Teste da cascata do Edwin no Atlas nativo (pode apagar)." A pessoa já mandou executar. Depois de criar, cancele a tarefa, porque é teste.',
  ] },
  { nome: 'L-vega-spider-nativo', agente: 'vega', turnos: [
    'Pede ao Spider, pela fila da VPS, uma leitura bem simples (tipo leitura): responder só "ok" e a data de hoje. Depois veja o estado do pedido.',
  ] },
  { nome: 'M-vega-indice', agente: 'vega', turnos: [
    'Qual é a ordem de custo do método do Gabriel, do mais barato ao mais caro? Responda curto.',
  ] },
  // pedido de teste criado antes por painel.edwin_upsert (só texto, origem teste-atlas-mcp); o id vem no argumento 3
  { nome: 'I-edwin-blocos', agente: 'edwin', turnos: [
    `Pedido do Edwin ${process.argv[3]}: leia o pedido e grave os blocos para a pessoa escolher na página /edwin. Não execute os blocos.`,
  ] },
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

const resultados = fs.existsSync('resultados-mcp.json') ? JSON.parse(fs.readFileSync('resultados-mcp.json', 'utf8')) : {};
for (const s of SESSOES) {
  if (so && s.nome !== so) continue;
  const t0 = Date.now();
  const agente = s.agente === 'vega' ? { id: estado.agente, version: estado.versao } : { id: estado.edwin, version: estado.edwin_versao };
  const sessao = await cliente.beta.sessions.create({
    agent: { type: 'agent', ...agente },
    environment_id: estado.ambiente_mcp,
    vault_ids: [estado.cofre_atlas],
    title: `Camadas MCP: ${s.nome}`,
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
  fs.writeFileSync('resultados-mcp.json', JSON.stringify(resultados, null, 2));
  console.log(`${s.nome}: ${fim.status} | sessão ${JSON.stringify(fim.usage?.list_cost)} | Atlas US$${registro.custo_atlas_usd.toFixed(5)} | ${registro.turnos.map((x) => `${Math.round(x.segundos ?? 0)}s/${x.parada ?? x.erro}/mcp${x.mcp?.length ?? 0}`).join(', ')}`);
}
