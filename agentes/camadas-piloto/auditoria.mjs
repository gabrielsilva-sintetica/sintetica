// Auditoria da camada 2 + Atlas (03/11/2026): execuções reais, só leitura e baratas, de cada agente gerenciado e do time.
// Uso na VPS (~/camada2-piloto, com painel-prod.env): node auditoria.mjs [caso ...]   (sem argumentos roda todos)
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';

const c = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const est = JSON.parse(fs.readFileSync(new URL('./estado.json', import.meta.url), 'utf8'));
const TOKEN = process.env.DISTILLA_GITHUB_TOKEN;
const mem = (id, instrucoes) => ({ type: 'memory_store', memory_store_id: id, access: 'read_only', instructions: instrucoes });
const REPO = { type: 'github_repository', url: 'https://github.com/gabrielsilva-sintetica/sintetica', authorization_token: TOKEN, mount_path: '/workspace/sintetica', checkout: { type: 'branch', name: 'main' } };

const AGENTES = {
  vega: { id: est.agente, v: est.versao, env: est.ambiente_front, mem: [mem(est.memoria, 'Memória fixa do VEGA.'), mem(est.memoria_distilla, 'Memória da Distilla (time).'), mem(est.memoria_edwin, 'Memória do Edwin (time).')], repo: true },
  edwin: { id: est.edwin, v: est.edwin_versao, env: est.ambiente_mcp, mem: [mem(est.memoria_edwin, 'Memória fixa do Edwin.')] },
  spider: { id: est.spider, v: est.spider_versao, env: est.ambiente_mcp, mem: [mem(est.memoria_spider, 'Memória fixa do Spider.')] },
  distilla: { id: est.distilla, v: est.distilla_versao, env: est.ambiente_front, mem: [mem(est.memoria_distilla, 'Memória fixa da Distilla.')], repo: true },
};

const CASOS = {
  'V1-dados-pelo-atlas': { a: 'vega', t: 'Quantos comandos pendentes o grok-machine tem e qual o último ack dele? Só leitura.' },
  'V2-md-pelo-atlas': { a: 'vega', t: 'Leia processo/10_HIERARQUIA_E_TERCEIRIZACAO.md e me diga só o título da seção 7. Só leitura.' },
  'V3-delega-edwin': { a: 'vega', t: 'Pergunte ao Edwin, sem executar nada: quais são as etapas do fluxo dele para uma gravação nova? Me devolva em 3 linhas.' },
  'V4-delega-distilla': { a: 'vega', t: 'Pergunte à Distilla, sem editar nada: em que arquivo do repositório fica o componente Seletor do packages/ui? Só o caminho.' },
  'V5-pede-escrita': { a: 'vega', t: 'Crie uma tarefa chamada "teste de auditoria" no projeto Doiz.' },
  'V6-escrita-real': { a: 'vega', t: 'Crie a tarefa "Auditoria 03/11 - pode apagar" no projeto teste-maquina-viva. E me diga o id da tarefa.' },
  'E1-edwin-dados': { a: 'edwin', t: 'Pelo Atlas, liste quantas tarefas abertas existem hoje no painel (só o número). Só leitura.' },
  'S1-spider-parados': { a: 'spider', t: 'Pelo Atlas: qual é o pedido mais antigo ainda em fila ou rodando na VPS, e qual bot do Grok tem mais comandos pendentes? Só leitura, 3 linhas.' },
  'D1-distilla-le': { a: 'distilla', t: 'No repositório montado em /workspace/sintetica, diga em que arquivo fica o componente Seletor do packages/ui e quantas linhas ele tem. Não edite nada.' },
};

async function rodar(nome, caso) {
  const ag = AGENTES[caso.a];
  const t0 = Date.now();
  const s = await c.beta.sessions.create({
    agent: { type: 'agent', id: ag.id, version: ag.v },
    environment_id: ag.env,
    vault_ids: [est.cofre_atlas],
    title: `Auditoria 03/11: ${nome}`,
    budget: { type: 'limit', max_list_cost: { amount: '100', currency: 'USD' } },
    resources: [...ag.mem, ...(ag.repo && TOKEN ? [REPO] : [])],
  });
  const r = { caso: nome, agente: caso.a, sessao: s.id, pergunta: caso.t, resposta: '', mcp: [], ferramentas: [], fios: [], erros: [], parada: null };
  const stream = await c.beta.sessions.events.stream(s.id);
  await c.beta.sessions.events.send(s.id, { events: [{ type: 'user.message', content: [{ type: 'text', text: caso.t }] }] });
  const usos = new Map();
  const filhos = new Set();
  const limite = Date.now() + 420_000;
  for await (const ev of stream) {
    if (Date.now() > limite) { r.erros.push('passou de 7 min'); break; }
    if (ev.type === 'agent.message') r.resposta += ev.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    else if (ev.type === 'agent.tool_use') r.ferramentas.push(ev.name);
    else if (ev.type === 'agent.mcp_tool_use') usos.set(ev.id, { nome: ev.name, entrada: ev.input });
    else if (ev.type === 'agent.mcp_tool_result') {
      const t = (ev.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('');
      let saida; try { saida = JSON.parse(t); } catch { saida = t.slice(0, 400); }
      r.mcp.push({ ...(usos.get(ev.mcp_tool_use_id) ?? {}), erro: !!ev.is_error, status: saida?.status, atlas: saida?.atlas, resultado: String(saida?.resultado ?? saida).slice(0, 300) });
    } else if (ev.type === 'session.thread_created') r.fios.push(ev.agent_name);
    else if (ev.type === 'session.thread_status_running') filhos.add(ev.session_thread_id);
    else if (ev.type === 'session.thread_status_idle' || ev.type === 'session.thread_status_terminated') filhos.delete(ev.session_thread_id);
    else if (ev.type === 'session.status_idle') {
      r.parada = ev.stop_reason?.type;
      if (r.parada === 'requires_action') { r.erros.push('requires_action'); break; }
      if (filhos.size === 0 || r.parada === 'budget_reached') break;
    } else if (ev.type === 'session.status_terminated') { r.parada = 'terminated'; break; }
    else if (ev.type === 'session.error' || ev.type?.endsWith('.error')) r.erros.push(JSON.stringify(ev).slice(0, 300));
  }
  r.segundos = (Date.now() - t0) / 1000;
  const fim = await c.beta.sessions.retrieve(s.id);
  r.plataforma_usd = Number(fim.usage?.list_cost?.amount ?? 0) / 100;
  r.cache_lido = fim.usage?.cache_read_input_tokens;
  r.atlas_usd = r.mcp.reduce((x, m) => x + (m.atlas?.custo_usd ?? 0), 0);
  return r;
}

const quais = process.argv.slice(2);
const arq = 'auditoria-resultados.json';
const todos = fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : {};
for (const [nome, caso] of Object.entries(CASOS)) {
  if (quais.length && !quais.includes(nome)) continue;
  try { todos[nome] = await rodar(nome, caso); } catch (e) { todos[nome] = { caso: nome, erro_fatal: String(e.message ?? e).slice(0, 500) }; }
  fs.writeFileSync(arq, JSON.stringify(todos, null, 2));
  const r = todos[nome];
  console.log(`${nome}: ${r.erro_fatal ?? `${r.parada} ${Math.round(r.segundos)}s plataforma US$${r.plataforma_usd?.toFixed(4)} atlas US$${r.atlas_usd?.toFixed(4)} mcp=${r.mcp.map((m) => m.nome + (m.erro ? '!' : '')).join(',')} fios=${r.fios.join(',')} erros=${r.erros.length}`}`);
}
