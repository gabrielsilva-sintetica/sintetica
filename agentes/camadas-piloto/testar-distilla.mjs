// Testa a Distilla gerenciada (sozinha e no time do VEGA) com execuções reais muito simples e baratas.
// Grava em resultados-distilla.json: eventos, ferramentas, chamadas MCP (com o custo que o Atlas devolve), fios do time,
// tokens por fio e o custo de tabela da sessão. Uso (na VPS, ~/camada2-piloto, env de painel-prod.env):
//   node testar-distilla.mjs <sessão> ["texto do turno" ...]   (sem texto, usa os turnos fixos da sessão)
import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs';

const cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const estado = JSON.parse(fs.readFileSync(new URL('./estado.json', import.meta.url), 'utf8'));
const [so, ...turnosDados] = process.argv.slice(2);
const TOKEN = process.env.DISTILLA_GITHUB_TOKEN;
if (!TOKEN) throw new Error('DISTILLA_GITHUB_TOKEN no ambiente');

const PRECO = { 'claude-sonnet-5-5': [2, 10, 2.5, 0.2], 'claude-haiku-5-5': [0.1, 0.5, 0.125, 0.01], 'claude-opus-5-5': [4, 20, 5, 0.2] };
const custo = (modelo, u) => {
  const [e, s, w, l] = PRECO[modelo] ?? PRECO['claude-sonnet-5-5'];
  return ((u.input_tokens ?? 0) * e + (u.output_tokens ?? 0) * s + (u.cache_creation_input_tokens ?? 0) * w + (u.cache_read_input_tokens ?? 0) * l) / 1e6;
};
const REPO = { type: 'github_repository', url: 'https://github.com/gabrielsilva-sintetica/sintetica', authorization_token: TOKEN, mount_path: '/workspace/sintetica', checkout: { type: 'branch', name: 'main' } };
const mem = (id, instrucoes) => ({ type: 'memory_store', memory_store_id: id, access: 'read_only', instructions: instrucoes });

const SESSOES = {
  'N-distilla-le': { agente: 'distilla', turnos: ['Teste rápido do repositório montado: diga a primeira linha do CLAUDE.md em /workspace/sintetica, o último commit (git log -1 --oneline) e o ramo atual. Não edite nada.'] },
  'O-distilla-push': { agente: 'distilla', turnos: ['Teste do push: crie o ramo distilla/teste-push a partir de origin/main, sem mudar nenhum arquivo do painel, faça um commit vazio (git commit --allow-empty -m "teste do push da Distilla gerenciada"), empurre o ramo e depois apague o ramo no remoto (git push origin --delete distilla/teste-push). Diga a saída de cada push.'] },
  'P-distilla-ajuste': { agente: 'distilla', turnos: [] },
  'Q-vega-delega': { agente: 'vega', turnos: [] },
  'R-distilla-videos': { agente: 'distilla', turnos: ['Consulta rápida, sem editar nada e sem pedir nada ao Atlas: pela skill metodo-dos-workers, que modelo de vídeo você usaria (a) para loop de peça parada com imagem aprovada, (b) para cena com movimento de câmera, (c) para atmosfera curta de composição livre? Para cada um, o tempo medido e uma limitação, e diga de qual arquivo tirou.'] },
  'S-distilla-direcao-videos': { agente: 'distilla', turnos: ['Consulta rápida, sem editar nada e sem pedir nada ao Atlas: pela skill metodo-dos-workers, (a) qual modelo de vídeo para um ativo predefinido que precisa ser muito preservado, só com flutuação? (b) qual para foto realista em aplicação comum, sem modelo caro? (c) o Mochi economiza unidades de computação? (d) posso descrever um ativo só por texto e esperar que saia reconhecível? Uma frase cada, com o número que a skill dá.'] },
};

async function turno(sessaoId, texto, registro, modeloDoFio) {
  const t0 = Date.now();
  const stream = await cliente.beta.sessions.events.stream(sessaoId);
  await cliente.beta.sessions.events.send(sessaoId, { events: [{ type: 'user.message', content: [{ type: 'text', text: texto }] }] });
  const r = { pergunta: texto, resposta: '', mcp: [], ferramentas: [], fios: [], mensagens_entre_fios: [], requisicoes: 0, tokens: {}, custo_tokens_usd: 0, parada: null };
  const filhosAtivos = new Set();
  const usos = new Map();
  for await (const ev of stream) {
    if (ev.type === 'agent.message') r.resposta += ev.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    else if (ev.type === 'agent.tool_use') r.ferramentas.push({ nome: ev.name, entrada: JSON.stringify(ev.input).slice(0, 400) });
    else if (ev.type === 'agent.tool_result' && ev.is_error) r.ferramentas.push({ erro: JSON.stringify(ev.content ?? '').slice(0, 400) });
    else if (ev.type === 'agent.mcp_tool_use') usos.set(ev.id, { nome: ev.name, entrada: ev.input });
    else if (ev.type === 'agent.mcp_tool_result') {
      const t = (ev.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('');
      let saida; try { saida = JSON.parse(t); } catch { saida = t.slice(0, 1500); }
      r.mcp.push({ ...(usos.get(ev.mcp_tool_use_id) ?? {}), erro: ev.is_error, saida });
    } else if (ev.type === 'span.model_request_end') {
      r.requisicoes++;
      const fio = ev.session_thread_id ?? 'principal';
      const modelo = modeloDoFio.get(fio) ?? registro.modelo;
      const u = ev.model_usage ?? {};
      const a = (r.tokens[fio] ??= { modelo, entrada: 0, saida: 0, escrita: 0, leitura: 0 });
      a.entrada += u.input_tokens ?? 0; a.saida += u.output_tokens ?? 0; a.escrita += u.cache_creation_input_tokens ?? 0; a.leitura += u.cache_read_input_tokens ?? 0;
      r.custo_tokens_usd += custo(modelo, u);
    } else if (ev.type === 'session.thread_created') {
      r.fios.push({ fio: ev.session_thread_id, agente: ev.agent_name });
      if (/distilla/i.test(ev.agent_name ?? '')) modeloDoFio.set(ev.session_thread_id, 'claude-sonnet-5-5');
      else if (/advisor|conselheiro/i.test(ev.agent_name ?? '')) modeloDoFio.set(ev.session_thread_id, 'claude-opus-5-5');
      else modeloDoFio.set(ev.session_thread_id, 'claude-haiku-5-5');
    } else if (ev.type === 'session.thread_status_running') filhosAtivos.add(ev.session_thread_id);
    else if (ev.type === 'session.thread_status_idle' || ev.type === 'session.thread_status_terminated') filhosAtivos.delete(ev.session_thread_id);
    else if (ev.type === 'agent.thread_message_sent' || ev.type === 'agent.thread_message_received')
      r.mensagens_entre_fios.push({ tipo: ev.type, com: ev.to_agent_name ?? ev.from_agent_name, texto: (ev.content ?? []).map((b) => b.text ?? '').join('').slice(0, 2000) });
    else if (ev.type === 'session.status_idle') {
      r.parada = ev.stop_reason?.type;
      if (r.parada === 'requires_action') { r.erro = 'requires_action inesperado'; break; }
      if (filhosAtivos.size === 0 || r.parada === 'budget_reached') break;
    } else if (ev.type === 'session.status_terminated') { r.parada = 'terminated'; break; }
    else if (ev.type === 'session.error' || ev.type?.endsWith('.error')) (r.erros ??= []).push(JSON.stringify(ev).slice(0, 600));
  }
  r.segundos = (Date.now() - t0) / 1000;
  r.custo_atlas_usd = r.mcp.reduce((s, m) => s + (m.saida?.atlas?.custo_usd ?? 0), 0);
  registro.turnos.push(r);
}

const resultados = fs.existsSync('resultados-distilla.json') ? JSON.parse(fs.readFileSync('resultados-distilla.json', 'utf8')) : {};
const s = SESSOES[so];
if (!s) throw new Error(`sessão desconhecida: ${so} (${Object.keys(SESSOES).join(', ')})`);
const turnos = turnosDados.length ? turnosDados : s.turnos;
const t0 = Date.now();
const vega = s.agente === 'vega';
const sessao = await cliente.beta.sessions.create({
  agent: { type: 'agent', ...(vega ? { id: estado.agente, version: estado.versao } : { id: estado.distilla, version: estado.distilla_versao }) },
  environment_id: estado.ambiente_front,
  vault_ids: [estado.cofre_atlas],
  title: `Distilla gerenciada: ${so}`,
  budget: { type: 'limit', max_list_cost: { amount: '100', currency: 'USD' } }, // centavos: US$1
  resources: [
    ...(vega ? [mem(estado.memoria, 'Memória fixa do VEGA: quem é quem, contas e decisões.')] : []),
    mem(estado.memoria_distilla, vega ? 'Memória fixa da Distilla (agente do time): para ela ler quando você a chamar.' : 'Memória fixa da Distilla: quem é quem, repositório e telas, como publicar, decisões.'),
    REPO,
  ],
});
const registro = { sessao: sessao.id, agente: s.agente, modelo: vega ? 'claude-haiku-5-5' : 'claude-sonnet-5-5', criar_segundos: (Date.now() - t0) / 1000, turnos: [] };
const modeloDoFio = new Map();
for (const t of turnos) {
  try { await turno(sessao.id, t, registro, modeloDoFio); } catch (e) { registro.turnos.push({ pergunta: t, erro: String(e.message ?? e).slice(0, 600) }); }
}
const fim = await cliente.beta.sessions.retrieve(sessao.id);
registro.uso_da_sessao = fim.usage;
registro.estado = fim.status;
registro.custo_tokens_usd = registro.turnos.reduce((x, t) => x + (t.custo_tokens_usd ?? 0), 0);
registro.custo_atlas_usd = registro.turnos.reduce((x, t) => x + (t.custo_atlas_usd ?? 0), 0);
resultados[so] = registro;
fs.writeFileSync('resultados-distilla.json', JSON.stringify(resultados, null, 2));
console.log(JSON.stringify({ so, sessao: sessao.id, estado: fim.status, criar_s: registro.criar_segundos, list_cost: fim.usage?.list_cost, tokens_usd: registro.custo_tokens_usd.toFixed(5), atlas_usd: registro.custo_atlas_usd.toFixed(5), turnos: registro.turnos.map((x) => ({ s: Math.round(x.segundos ?? 0), parada: x.parada ?? x.erro, req: x.requisicoes, ferramentas: x.ferramentas?.length, mcp: x.mcp?.map((m) => `${m.nome}:${m.saida?.status ?? (m.erro ? 'erro' : '?')}`), fios: x.fios?.map((f) => f.agente), tokens: x.tokens, erros: x.erros, resposta: x.resposta?.slice(0, 1200) })) }, null, 2));
