// Subcomandos da frota do Grok (D1), pelas mesmas funções que a tela e o Vega usam:
// register_grok_bot, upsert_hosted_agent, list_fleet, post_agent_message, list_agent_messages, talk_to_agent,
// post_system_notice, list_system_notices.
//   a2a bot registrar [--slug <s>] [--nome <n>] [--papel machine|task_giver|vega_chat|vega_retro|task_bot] [--pai <slug>] [--secao-do-projeto <slug>]
//                     [--projeto <slug>] [--secao "<seção no Grok>"] [--conversa <thread_id>] [--ref <link do bot>] [--descricao <t>]
//                     [--conta <rótulo>] [--grupo principal|secundaria]
//   a2a bot agente upsert --tipo claude_code|antigravity|cursor_cloud|colab|claude_web|chatgpt_web|gemini_web|grok_web|deepseek_web|cloud_vm|terminal|other
//                     --nome "<nome exato do chat ou da tarefa>" [--projeto <slug>] [--ref <link ou id>] [--conta <rótulo>]
//                     [--onde desktop_app|cli|browser|cloud_vm|colab_vm|api] [--status online|idle|busy|offline|error] [--aposentar] [--slug <s>]
//   a2a frota [--projeto <slug>] [--bot <slug>] [--aposentados]
//   a2a responder --comando <id> --texto "..."      (ou --conversa <thread_id> [--foco <slug>])
//   a2a conversa [--agente <slug>] [--bot <slug>] [--conversa <thread_id>] [--depois <seq>]
//   a2a falar --agente <slug> | --papel <papel>  --texto "..." [--intencao ...] [--conversa <thread_id>] [--contexto <json>]
//   a2a aviso update_started|update_done|update_failed|info [--titulo <t>] [--corpo <t>] [--sem-broadcast]
//   a2a aviso creditos --conta <grok-1|grok-2|...> [--renova <ISO>]   (conta sem créditos: state=limit_reached + aviso; o Atlas troca de grupo)
//   a2a avisos [--horas <n>]
//   a2a worker upsert --tipo chatgpt_web|grok_web|gemini_web|claude_web|deepseek_web|other --nome "<título do chat>" --url <guia>
//             --navegador "<Chrome do Grok…>" [--host <máquina>] [--comandante <slug>] [--conta <rótulo>] [--projeto <slug>] [--aposentar]
//   a2a radio pendentes [--minutos 5]            (corpos e rotas com tráfego novo, com os dados, para escrever o rádio)
//   a2a radio gravar --json '{"de":"<slug>","para":"<slug|vazio>","projeto":"<slug>","falas":[{"quem","texto","texto_en"}]}'
//   a2a acesso gravar --rotulo <x> --servico <S> [--conta] [--login] [--senha] [--dois-fatores] [--vault-grok] [--perfil-chrome] [--url] [--usado-para a,b] [--tutorial "..."]
//   a2a acesso ler --rotulo <x> | --servico <S> | --busca <texto> [--revelar: mostra a senha; sem ele vem mascarada]      a2a acesso listar (sem senha)      (cofre do painel: logins e senhas)
//   a2a manual gravar --slug <x> [--status homologado] [--conta ...] [--limites ...]   (homologa ou completa uma ficha)
//   a2a manual [--camada diretor|gerente|agente|fabrica|worker] [--status homologado|candidato]   (Manual de Bordo: quem faz o quê)
//   a2a despachar [--tipo texto|pesquisa|codigo_simples|imagem_alto_nivel|imagem_volume|video_animacao|upscaling|transformar_arquivo|repo_pontual|codigo_branch|arquitetura_banco_api|front_end|gpu|mudar_painel|maquina_e_logins|criar_bot] [--tarefa "texto"] [--tamanho pequeno|medio|grande]   (quem usar, por quê e como multiplicar)
//   a2a orientacao gravar --slug <x> --titulo "..." --palavras "<frase do Gabriel, sem edição>" --origem "<onde e quando ele falou>" --lembrete "<frase curta que vai em cada comando>" [--prevencao ...] [--pergunta ...] [--escopo diretor,gerente] [--deteccao <json>] | listar | candidatas | md [--saida <arquivo>]   (orientações do Gabriel: só com a frase dele e a origem)
//   a2a lotacao                                  (contas, sessões em andamento e como multiplicar cada ferramenta)
//   a2a spider casos [--estado aberto|em_ia|resolvido] | ciclo [--sem-consertar] | rituais      (casos, ciclo de varredura e rituais por worktree)
//   a2a metricas [--dias 7]                      (velocidade: mediana e p90 de tarefas, execuções, packets e demandas)
//   a2a tempo --tarefa <slug> --projeto <slug> | --packet <PKT-…> | --execucao <run_id>
//             [--inicio <ISO>] [--pegou <ISO>] [--fim <ISO>]   (horário real de início e fim)
// O bot é sempre o A2A_AGENT_SLUG deste terminal (cada Grok Bot tem o seu). Escrita com o Supabase fora do ar vai
// para a fila local (a2a fila reenviar).

import { workerLink, workerAbrir, workerListar, andamento } from './comandos-worker-link.js';
import { executarCursor, executarRepo } from './comandos-cursor.js';
import fs from 'node:fs';
import { ErroDeUso } from './dados.js';
import { escrever, lerEntradaBase } from './comandos-dados.js';

export const COMANDOS_DA_FROTA = new Set(['bot', 'frota', 'responder', 'conversa', 'falar', 'aviso', 'avisos', 'metricas', 'tempo', 'worker', 'andamento', 'radio', 'manual', 'acesso', 'despachar', 'lotacao', 'spider', 'orientacao', 'repo', 'cursor']);

const texto = (flags, nome) => {
  const v = flags[nome];
  if (v === undefined) return undefined;
  if (v === true) throw new ErroDeUso(`A opção --${nome} precisa de um valor.`);
  return String(v);
};

/** --metadados '{...}': objeto livre que vai em `metadata` (máquina, GPU, repositório, navegador, guia...). */
function metadados(flags, p) {
  const m = texto(flags, 'metadados');
  if (m === undefined) return p;
  let obj;
  try {
    obj = JSON.parse(m);
  } catch {
    throw new ErroDeUso('--metadados precisa ser um objeto JSON.');
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new ErroDeUso('--metadados precisa ser um objeto JSON.');
  return { ...p, metadata: { ...(p.metadata ?? {}), ...obj } };
}

/** Copia as flags presentes para os campos da função (as flags vencem a entrada base). */
function mapear(base, flags, mapa) {
  const p = { ...(base ?? {}) };
  for (const [flag, campo] of Object.entries(mapa)) {
    const v = texto(flags, flag);
    if (v !== undefined) p[campo] = v;
  }
  return p;
}

async function bot(ctx, positional, flags) {
  const [, acao, sub] = positional;
  const eu = ctx.config.agentSlug;
  if (acao === 'registrar') {
    const p = mapear(await lerEntradaBase(flags, positional), flags, {
      slug: 'slug', nome: 'name', papel: 'role', pai: 'parent', projeto: 'project', secao: 'section',
      conversa: 'origin_thread_id', ref: 'external_ref', descricao: 'description', conta: 'account_label', host: 'host',
    });
    // a seção do PROJETO onde o bot trabalha (a cidade da galáxia onde a estação dele estaciona); `--secao` é a do Grok
    const secaoDoProjeto = texto(flags, 'secao-do-projeto');
    if (secaoDoProjeto !== undefined) p.metadata = { ...(p.metadata ?? {}), section: secaoDoProjeto };
    Object.assign(p, metadados(flags, p));
    const grupo = texto(flags, 'grupo');
    if (grupo !== undefined) {
      if (!['principal', 'secundaria'].includes(grupo)) throw new ErroDeUso('--grupo aceita principal ou secundaria.');
      p.metadata = { ...(p.metadata ?? {}), grupo };
    }
    if (!p.slug) p.slug = eu;
    return await escrever(ctx, 'register_grok_bot', p, (x) => ctx.client.registerGrokBot(x));
  }
  if (acao === 'agente' && sub === 'upsert') {
    const p = mapear(await lerEntradaBase(flags, positional), flags, {
      tipo: 'kind', nome: 'name', projeto: 'project', ref: 'external_ref', conta: 'account_label', onde: 'surface',
      status: 'status', slug: 'slug', descricao: 'description', provedor: 'provider',
    });
    Object.assign(p, metadados(flags, p));
    if (flags.aposentar) p.retired = true;
    if (!p.bot) p.bot = eu;
    if (!p.name) throw new ErroDeUso('Informe --nome com o nome exato do chat, da tarefa ou da sessão, como aparece na ferramenta (a ferramenta vai em --tipo).');
    if (!p.kind) throw new ErroDeUso('Informe --tipo (claude_code, antigravity, cursor_cloud, colab, claude_web, chatgpt_web, gemini_web, grok_web, deepseek_web, cloud_vm, terminal ou other).');
    return await escrever(ctx, 'upsert_hosted_agent', p, (x) => ctx.client.upsertHostedAgent(x));
  }
  if (acao === 'listar') return await frota(ctx, flags);
  throw new ErroDeUso(
    'Uso: a2a bot registrar [--papel task_bot] [--pai grok-task-giver] [--projeto <slug>] [--secao "<seção no Grok>"] [--secao-do-projeto <slug da seção do projeto>] [--conversa <thread_id>] | a2a bot agente upsert --tipo claude_code --nome "<nome do chat>" [--ref <id>] [--conta <rótulo>] | a2a bot listar',
  );
}

async function frota(ctx, flags) {
  const p = mapear({}, flags, { projeto: 'project', bot: 'bot' });
  if (flags.aposentados) p.include_retired = true;
  return { saida: await ctx.client.listFleet(p) };
}

async function responder(ctx, positional, flags) {
  const p = mapear(await lerEntradaBase(flags, positional), flags, {
    comando: 'command', texto: 'text', conversa: 'thread_id', foco: 'focus',
  });
  if (!p.text) throw new ErroDeUso('Informe --texto com a resposta.');
  if (!p.command && !p.thread_id) throw new ErroDeUso('Informe --comando <id> (a resposta cai na conversa de onde ele veio) ou --conversa <thread_id>.');
  p.bot = p.bot ?? ctx.config.agentSlug;
  return await escrever(ctx, 'post_agent_message', p, (x) => ctx.client.postAgentMessage(x));
}

async function conversa(ctx, flags) {
  const p = mapear({}, flags, { agente: 'agent', bot: 'bot', conversa: 'thread_id', depois: 'after_seq', limite: 'limit' });
  if (p.after_seq) p.after_seq = Number(p.after_seq);
  if (p.limit) p.limit = Number(p.limit);
  return { saida: await ctx.client.listAgentMessages(p) };
}

async function falar(ctx, positional, flags) {
  const p = mapear(await lerEntradaBase(flags, positional), flags, {
    agente: 'agent', papel: 'role', texto: 'text', intencao: 'intent', conversa: 'thread_id',
  });
  const c = texto(flags, 'contexto');
  if (c !== undefined) {
    try {
      p.context = JSON.parse(c);
    } catch {
      throw new ErroDeUso('--contexto precisa ser um objeto JSON.');
    }
  }
  if (!p.agent && !p.role) throw new ErroDeUso('Informe --agente <slug> ou --papel machine|task_giver|vega_chat|vega_retro.');
  if (!p.text) throw new ErroDeUso('Informe --texto.');
  p.author = ctx.config.agentSlug;
  return await escrever(ctx, 'talk_to_agent', p, (x) => ctx.client.talkToAgent(x));
}

async function aviso(ctx, positional, flags) {
  const [, kind] = positional;
  if (kind === 'creditos') {
    // Créditos esgotados numa conta: marca limit_reached (com a data de renovação) e avisa os bots.
    const conta = texto(flags, 'conta');
    if (!conta) throw new ErroDeUso('Uso: a2a aviso creditos --conta <grok-1|grok-2|...> [--renova <ISO>] [--corpo "..."]');
    const renova = texto(flags, 'renova') ?? null;
    const estado = await ctx.client.setAccountState(conta, 'limit_reached', renova);
    const aviso = await escrever(ctx, 'post_system_notice', {
      kind: 'info', title: `Créditos esgotados na conta ${conta}`, by: ctx.config.agentSlug,
      body: texto(flags, 'corpo') ?? `A conta ${conta} ficou sem créditos${renova ? ` (renova em ${renova})` : ''}. O Atlas troca o grupo ativo.`,
    }, (x) => ctx.client.postSystemNotice(x));
    return { saida: { conta: estado, aviso: aviso.saida ?? aviso } };
  }
  const KINDS = ['update_started', 'update_done', 'update_failed', 'info'];
  if (!KINDS.includes(kind)) throw new ErroDeUso(`Uso: a2a aviso ${KINDS.join('|')} [--titulo "..."] [--corpo "..."] [--sem-broadcast]`);
  const p = mapear({ kind }, flags, { titulo: 'title', corpo: 'body' });
  if (flags['sem-broadcast']) p.broadcast = false;
  p.by = ctx.config.agentSlug;
  return await escrever(ctx, 'post_system_notice', p, (x) => ctx.client.postSystemNotice(x));
}

/** Chat de IA numa guia de navegador. Comandante padrão = este bot (A2A_AGENT_SLUG). */
async function worker(ctx, positional, flags) {
  const [, acao] = positional;
  if (acao === 'link') return await workerLink(ctx, positional, flags, escrever);
  if (acao === 'abrir') return await workerAbrir(ctx, positional, flags);
  if (acao === 'listar') return await workerListar(ctx, flags);
  if (acao !== 'upsert') throw new ErroDeUso('Uso: a2a worker upsert --tipo chatgpt_web --nome "<título do chat>" --url <guia> --navegador "<navegador>" [--host <máquina>]');
  const p = metadados(flags, mapear(await lerEntradaBase(flags, positional), flags, {
    tipo: 'kind', nome: 'name', url: 'tab_url', navegador: 'browser', host: 'host', comandante: 'commander',
    conta: 'account_label', projeto: 'project', status: 'status', slug: 'slug', descricao: 'description',
    'tipo-do-comandante': 'commander_kind', 'nome-do-comandante': 'commander_name',
  }));
  if (flags.aposentar) p.retired = true;
  if (!p.commander) p.commander = ctx.config.agentSlug;
  if (!p.name) throw new ErroDeUso('Informe --nome com o título real do chat na guia.');
  return await escrever(ctx, 'upsert_worker', p, (x) => ctx.client.upsertWorker(x));
}

/** Rádio da galáxia: o que escrever (pendentes) e gravar o diálogo (falas curtas em pt-BR e inglês). */
async function radio(ctx, positional, flags) {
  const [, acao] = positional;
  if (acao === 'pendentes') {
    const m = texto(flags, 'minutos');
    return { saida: await ctx.client.radioPendentes(m ? { minutos: Number(m) } : {}) };
  }
  if (acao === 'gravar') {
    const p = mapear(await lerEntradaBase(flags, positional), flags, { de: 'de', para: 'para', projeto: 'projeto', resumo: 'resumo' });
    if (!p.de) throw new ErroDeUso('Informe "de" (slug do corpo ou de quem chamou).');
    if (!Array.isArray(p.falas) || p.falas.length === 0) throw new ErroDeUso('Informe "falas": [{"quem","texto","texto_en"}] (1 a 4) no --json ou --arquivo.');
    p.autor = p.autor ?? ctx.config.agentSlug;
    return await escrever(ctx, 'radio_gravar', p, (x) => ctx.client.radioGravar(x));
  }
  throw new ErroDeUso(`Uso: a2a radio pendentes [--minutos 5] | a2a radio gravar --json '{"de":"<slug>","falas":[{"quem":"<slug>","texto":"...","texto_en":"..."}]}'`);
}

/** Percorre a resposta do cofre ({itens:[...]}, uma lista ou um item) e aplica `f` a cada acesso. */
const porAcesso = (r, f) => (Array.isArray(r?.itens) ? { ...r, itens: r.itens.map(f) } : Array.isArray(r) ? r.map(f) : r && typeof r === 'object' ? f(r) : r);
/** listar nunca mostra a senha: só avisa se existe (03/11/2026, pedido do Gabriel: a senha não pode sair em texto puro numa listagem). */
const semSenha = (a) => { if (!a || typeof a !== 'object' || !('senha' in a)) return a; const { senha, ...resto } = a; return { ...resto, tem_senha: !!senha }; };
/** ler mascara a senha por padrão; `--revelar` mostra. */
const mascarada = (a) => (a && typeof a === 'object' && a.senha ? { ...a, senha: '***  (use --revelar para ver)' } : a);

/** Cofre de acessos: gravar (só completa, nunca apaga), ler (senha mascarada; --revelar mostra) e listar (sem senha). */
async function acesso(ctx, positional, flags) {
  const [, acao] = positional;
  if (acao === 'gravar') {
    const p = mapear(await lerEntradaBase(flags, positional), flags, {
      rotulo: 'rotulo', servico: 'servico', conta: 'conta', login: 'login', senha: 'senha', 'dois-fatores': 'dois_fatores',
      'vault-grok': 'vault_grok', 'perfil-chrome': 'perfil_chrome', url: 'url', 'usado-para': 'usado_para', tutorial: 'tutorial', notas: 'notas',
    });
    if (!p.rotulo) throw new ErroDeUso('Informe --rotulo (ex.: google-sintetica, github-sintetica, deepseek-1).');
    p.por = p.por ?? ctx.config.agentSlug;
    return await escrever(ctx, 'acesso_gravar', p, (x) => ctx.client.acessoGravar(x));
  }
  if (acao === 'ler') {
    const p = mapear({}, flags, { rotulo: 'rotulo', servico: 'servico', busca: 'busca' });
    if (!p.rotulo && !p.servico && !p.busca) throw new ErroDeUso('Informe --rotulo, --servico ou --busca.');
    const r = await ctx.client.acessoLer(p);
    return { saida: flags.revelar ? r : porAcesso(r, mascarada) };
  }
  if (acao === 'listar') return { saida: porAcesso(await ctx.client.acessoListar({}), semSenha) };
  throw new ErroDeUso('Uso: a2a acesso gravar --rotulo <x> --servico <S> [--senha ...] [--tutorial "..."] | a2a acesso ler --rotulo <x> [--revelar] | a2a acesso listar');
}

async function metricas(ctx, flags) {
  const d = texto(flags, 'dias');
  const dias = d === undefined ? 7 : Number(d);
  if (!Number.isInteger(dias) || dias < 1 || dias > 90) throw new ErroDeUso('--dias aceita um inteiro de 1 a 90.');
  return { saida: await ctx.client.speedMetrics(dias) };
}

async function tempo(ctx, positional, flags) {
  const p = mapear(await lerEntradaBase(flags, positional), flags, {
    tarefa: 'task', projeto: 'project', packet: 'packet', execucao: 'run_id', inicio: 'started_at', pegou: 'claimed_at', fim: 'completed_at',
  });
  if (p.run_id && p.completed_at) { p.ended_at = p.completed_at; delete p.completed_at; }
  if (!p.task && !p.task_id && !p.packet && !p.run_id) throw new ErroDeUso('Informe --tarefa <slug> (com --projeto), --packet <PKT-…> ou --execucao <run_id>.');
  if (!p.started_at && !p.claimed_at && !p.completed_at && !p.ended_at) throw new ErroDeUso('Informe --inicio, --pegou ou --fim (ISO 8601).');
  return await escrever(ctx, 'record_timing', p, (x) => ctx.client.recordTiming(x));
}

export async function executarFrota(comando, positional, flags, ctx) {
  switch (comando) {
    case 'repo':
      return await executarRepo(ctx, positional, flags);
    case 'cursor':
      return await executarCursor(ctx, positional, flags);
    case 'metricas':
      return await metricas(ctx, flags);
    case 'andamento':
      return await andamento(ctx, positional, flags, escrever);
    case 'worker':
      return await worker(ctx, positional, flags);
    case 'radio':
      return await radio(ctx, positional, flags);
    case 'acesso':
      return await acesso(ctx, positional, flags);
    case 'manual':
      if (positional[1] === 'gravar') {
        const p = mapear(await lerEntradaBase(flags, positional), flags, {
          slug: 'slug', camada: 'camada', nome: 'nome', narrativa: 'narrativa', tipo: 'tipo', provedor: 'provedor', onde: 'onde',
          conta: 'conta', custo: 'custo', 'como-chamar': 'como_chamar', limites: 'limites', status: 'status',
        });
        if (!p.slug) throw new ErroDeUso('Informe --slug da ficha (ex.: kimi-web).');
        return await escrever(ctx, 'manual_gravar', p, (x) => ctx.client.manualGravar(x));
      }
      return { saida: await ctx.client.manualDeBordo(mapear({}, flags, { camada: 'camada', status: 'status' })) };
    case 'orientacao': {
      if (positional[1] === 'gravar') {
        const p = mapear({}, flags, { slug: 'slug', titulo: 'titulo', palavras: 'palavras_do_gabriel', origem: 'origem', lembrete: 'lembrete', prevencao: 'prevencao', pergunta: 'pergunta' });
        if (typeof flags.escopo === 'string') p.escopo = flags.escopo.split(',').map((x) => x.trim()).filter(Boolean);
        if (typeof flags.deteccao === 'string') p.deteccao = JSON.parse(flags.deteccao);
        if (!p.slug) throw new ErroDeUso('Informe --slug da orientação.');
        return { saida: await ctx.client.orientacaoGravar(p) };
      }
      if (positional[1] === 'candidatas') return { saida: await ctx.client.orientacaoCandidatas({}) };
      if (positional[1] === 'md') {
        const texto = await ctx.client.orientacoesMd({});
        if (typeof flags.saida === 'string') {
          fs.writeFileSync(flags.saida, `${texto}
`, 'utf8');
          return { saida: { escrito: flags.saida, caracteres: String(texto).length } };
        }
        return { saida: { md: texto } };
      }
      return { saida: await ctx.client.orientacaoListar(flags.todas ? { todas: true } : {}) };
    }
    case 'despachar':
      return { saida: await ctx.client.despacharSugestao(mapear({}, flags, { tipo: 'tipo', tarefa: 'tarefa', tamanho: 'tamanho' })) };
    case 'lotacao':
      return { saida: await ctx.client.lotacao({}) };
    case 'spider':
      if (positional[1] === 'ciclo') return { saida: await ctx.client.spiderCiclo(flags['sem-consertar'] ? { consertar: false } : {}) };
      if (positional[1] === 'rituais') return { saida: await ctx.client.ritualLista({}) };
      return { saida: await ctx.client.spiderCasos(mapear({}, flags, { estado: 'estado' })) };
    case 'tempo':
      return await tempo(ctx, positional, flags);
    case 'bot':
      return await bot(ctx, positional, flags);
    case 'frota':
      return await frota(ctx, flags);
    case 'responder':
      return await responder(ctx, positional, flags);
    case 'conversa':
      return await conversa(ctx, flags);
    case 'falar':
      return await falar(ctx, positional, flags);
    case 'aviso':
      return await aviso(ctx, positional, flags);
    default: {
      const horas = texto(flags, 'horas');
      return { saida: await ctx.client.listSystemNotices(horas ? { hours: Number(horas) } : {}) };
    }
  }
}
