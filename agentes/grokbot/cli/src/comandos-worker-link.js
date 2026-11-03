// Links dos chats de Workers ligados ao registro permanente de tarefas (contrato: docs/integracoes/registro-de-tarefas-e-troca-de-contas.md).
//   a2a worker link <registro_id> --tipo chatgpt_web|... --nome "<título do chat>" --url <link do chat> [--navegador ..] [--host <máquina>] [--conta <rótulo>] [--substitui <url antiga>]
//   a2a worker abrir <registro_id> [--tipo <tipo>]      (devolve os links salvos para a próxima máquina reabrir os mesmos chats)
//   a2a worker listar [--projeto <slug>] [--estado em_andamento,parada]   (tarefas com links de Workers e VMs do Colab vivas, como o Atlas lê)
// Gravar de novo o mesmo link atualiza, não duplica. O link nunca leva credencial. O chat continua no navegador da máquina onde está.
import { ErroDeUso } from './dados.js';

const SEGREDOS_NA_URL = /^(token|access_token|id_token|refresh_token|key|api_key|apikey|secret|password|passwd|senha|auth|code|session|sid|sessionid|jwt)$/i;

const TIPOS = ['chatgpt_web', 'grok_web', 'gemini_web', 'claude_web', 'deepseek_web', 'gpt', 'other'];

/** Link do chat sem credencial: http(s), sem usuário:senha, sem token na query; o fragmento (#...) sai. Devolve a forma canônica. */
export function normalizarLinkDoChat(bruto) {
  if (bruto === undefined || bruto === true || String(bruto).trim() === '') throw new ErroDeUso('Informe --url com o link do chat do Worker.');
  let u;
  try { u = new URL(String(bruto).trim()); } catch { throw new ErroDeUso(`Link inválido: '${bruto}'. Use o endereço completo do chat (https://...).`); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new ErroDeUso('O link do chat deve começar com http:// ou https://.');
  if (u.username || u.password) throw new ErroDeUso('O link do chat não pode levar usuário e senha.');
  for (const k of u.searchParams.keys()) {
    if (SEGREDOS_NA_URL.test(k)) throw new ErroDeUso(`O link do chat não pode levar credencial (parâmetro '${k}'). Salve só o endereço do chat.`);
  }
  u.hash = '';
  const s = u.toString();
  return s.endsWith('/') && u.pathname !== '/' ? s.slice(0, -1) : s;
}

const texto = (flags, nome) => {
  const v = flags[nome];
  if (v === undefined) return undefined;
  if (v === true) throw new ErroDeUso(`A opção --${nome} precisa de um valor.`);
  return String(v);
};

/** Registro por id (a função de listar não filtra por id: lê até 1000 e escolhe; são poucas tarefas em aberto). */
async function lerRegistro(ctx, id) {
  const lista = await ctx.client.registroTarefasListar({ limit: 1000 });
  const item = (Array.isArray(lista) ? lista : []).find(r => r.id === id);
  if (!item) throw new ErroDeUso(`Não achei o registro de tarefa '${id}'.`);
  return item;
}

export async function workerLink(ctx, positional, flags, escrever) {
  const registro = positional[2];
  if (!registro) throw new ErroDeUso('Uso: a2a worker link <registro_id> --tipo chatgpt_web --nome "<título do chat>" --url <link do chat> [--host <máquina>] [--conta <rótulo>] [--substitui <url antiga>]');
  const tipo = texto(flags, 'tipo');
  if (!tipo || !TIPOS.includes(tipo)) throw new ErroDeUso(`Informe --tipo do Worker (${TIPOS.join(', ')}).`);
  const nome = texto(flags, 'nome');
  if (!nome) throw new ErroDeUso('Informe --nome com o título real do chat na guia.');
  const url = normalizarLinkDoChat(flags.url);
  const substitui = flags.substitui === undefined ? undefined : normalizarLinkDoChat(flags.substitui);
  const maquina = texto(flags, 'host') ?? texto(flags, 'maquina');
  const conta = texto(flags, 'conta');
  const atual = await lerRegistro(ctx, registro);
  const existentes = Array.isArray(atual.worker_links) ? atual.worker_links : [];
  const jaTinha = existentes.some(l => l.url === (substitui ?? url));
  // 1) o Worker em painel.agents (external_ref = o link): o upsert_worker já é idempotente
  const agente = { kind: tipo, name: nome, tab_url: url, commander: ctx.config.agentSlug };
  for (const [flag, campo] of [['navegador', 'browser'], ['projeto', 'project']]) { const v = texto(flags, flag); if (v) agente[campo] = v; }
  if (maquina) agente.host = maquina;
  if (conta) agente.account_label = conta;
  const rAgente = await escrever(ctx, 'upsert_worker', agente, (x) => ctx.client.upsertWorker(x));
  if (rAgente.exit) return rAgente;
  // 2) o chat mudou de endereço: tira o link antigo antes de gravar o novo
  if (substitui && substitui !== url) {
    const sem = existentes.filter(l => l.url !== substitui);
    const r = await escrever(ctx, 'registro_tarefa_gravar', { id: registro, worker_links: sem }, (x) => ctx.client.registroTarefaGravar(x));
    if (r.exit) return r;
  }
  // 3) o link no registro da tarefa (a mesma url só atualiza o item) e em agents.external_ref
  const link = { id: registro, worker: tipo, url, titulo: nome };
  if (conta) link.conta_label = conta;
  if (maquina) link.maquina = maquina;
  if (rAgente.saida?.slug) link.agente_slug = rAgente.saida.slug;
  const rReg = await escrever(ctx, 'registro_tarefa_worker_link', link, (x) => ctx.client.registroTarefaWorkerLink(x));
  if (rReg.exit) return rReg;
  return { saida: { registro, agente: rAgente.saida?.slug ?? null, links: (rReg.saida?.worker_links ?? []).length, url, acao: jaTinha ? 'updated' : 'created' } };
}

export async function workerAbrir(ctx, positional, flags) {
  const registro = positional[2];
  if (!registro) throw new ErroDeUso('Uso: a2a worker abrir <registro_id> [--tipo <tipo>]');
  const atual = await lerRegistro(ctx, registro);
  const tipo = texto(flags, 'tipo');
  const links = (atual.worker_links ?? []).filter(l => !tipo || l.worker === tipo);
  return {
    saida: {
      registro, titulo: atual.titulo, estado: atual.estado, md_continuidade: atual.md_continuidade ?? null, ultimo_ponto: atual.ultimo_ponto ?? null,
      links,
      como_reabrir: 'Abra cada url no navegador desta máquina (a conta logada é a de conta_label) e continue no mesmo chat; se o chat mudar de endereço, grave de novo com a2a worker link --substitui <url antiga>.'
    }
  };
}

/** O que o Atlas lê: tarefas em aberto (ou o estado pedido) com worker_links e, em cada uma, a VM do Colab ligada (colab_job_id) com o estado dela. */
export async function workerListar(ctx, flags) {
  const p = { limit: 1000 };
  const projeto = texto(flags, 'projeto');
  if (projeto) p.projeto = projeto;
  const estado = texto(flags, 'estado');
  const estados = estado ? estado.split(',').map(s => s.trim()) : ['em_andamento', 'parada'];
  const lista = await ctx.client.registroTarefasListar(p);
  const tarefas = (Array.isArray(lista) ? lista : []).filter(r => estados.includes(r.estado));
  let vms = [];
  if (tarefas.some(r => r.colab_job_id)) {
    const r = await ctx.client.listColabJobs({ limit: 200 });
    vms = r?.items ?? [];
  }
  const items = tarefas.map(r => ({
    ...r,
    colab: r.colab_job_id ? (vms.find(j => j.id === r.colab_job_id) ?? { id: r.colab_job_id, state: 'desconhecido' }) : null
  }));
  return { saida: { items, vms_vivas: items.filter(r => r.colab && ['queued', 'running'].includes(r.colab.state)).length } };
}

/** a2a andamento gravar <registro_id> --titulo ... [--projeto --camada --maquina --conta --grupo --repo --branch --md --ultimo-ponto --estado]  |  a2a andamento estado <registro_id> --estado em_andamento|parada|finalizada [--ultimo-ponto "..."] */
export async function andamento(ctx, positional, flags, escrever) {
  const [, acao, id] = positional;
  const usoErro = new ErroDeUso('Uso: a2a andamento gravar <registro_id> --titulo "..." [--projeto <slug>] [--camada worker|gerente|diretor|industria] [--maquina <host>] [--conta <rótulo>] [--grupo principal|secundaria] [--repo r] [--branch b] [--md <caminho>] [--ultimo-ponto "..."] [--estado em_andamento|parada|finalizada] | a2a andamento estado <registro_id> --estado parada [--ultimo-ponto "..."] | a2a andamento listar [--projeto <slug>] [--estado ...]');
  if (acao === 'listar') return await workerListar(ctx, flags);
  if (!id || (acao !== 'gravar' && acao !== 'estado')) throw usoErro;
  const mapa = { titulo: 'titulo', projeto: 'projeto', camada: 'camada', maquina: 'maquina', conta: 'conta_label', grupo: 'grupo', repo: 'repo', branch: 'branch', md: 'md_continuidade', 'ultimo-ponto': 'ultimo_ponto', estado: 'estado', agente: 'agente_slug' };
  const p = { id };
  for (const [flag, campo] of Object.entries(mapa)) { const v = texto(flags, flag); if (v !== undefined) p[campo] = v; }
  if (acao === 'estado') {
    if (!p.estado) throw usoErro;
    return await escrever(ctx, 'registro_tarefa_estado', { id, estado: p.estado, ...(p.ultimo_ponto ? { ultimo_ponto: p.ultimo_ponto } : {}) }, (x) => ctx.client.registroTarefaEstado(x));
  }
  if (p.estado && !['em_andamento', 'parada', 'finalizada'].includes(p.estado)) throw new ErroDeUso('--estado aceita em_andamento, parada ou finalizada.');
  return await escrever(ctx, 'registro_tarefa_gravar', p, (x) => ctx.client.registroTarefaGravar(x));
}
