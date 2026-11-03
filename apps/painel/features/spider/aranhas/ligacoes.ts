// O que liga cada aranha a dado real: LOG e CONEXÃO. Ordem do Gabriel (03/11/2026): "toda aranha que aparece de fato tem log,
// conexão, etc". Regra: uma aranha só é desenhada se `ligar*` devolver uma ligação; sem log real ou sem conexão real, ela não
// existe (nada inventado). O mapa da /spider, o Universo e a galáxia leem daqui, então mostram o mesmo log e a mesma conexão.
//  - LOG: o que o dado diz que aconteceu, com hora e texto reais: execução do Spider (`painel.spider_execucoes`), mensagem
//    ou erro do agente no dossiê (`painel.spider_logs`), pedido do Spider, resultado da checagem da conexão, ou a evidência
//    do próprio caso (o que o check achou e quando viu de novo).
//  - CONEXÃO: o corpo real onde ela se prende: o agente dono (nó da teia), a conexão da tela /conexoes, o projeto ou a
//    máquina (o agente `spider-vps` mora na VPS). O alvo do caso nem sempre diz isso (vem `<uuid>` de comando, `llm_usage`,
//    `services/agente/src/papeis.ts#MANAGER`): então o check diz qual conexão ele mede (`CONEXAO_DO_CHECK`) e o detalhe diz
//    o agente ("send_message (pending) para <nome> parado há 12h").
import type { CasoDoSpider, ExecucaoDoSpider, LogsDoSpider } from '../api';
import type { Reorganizado } from './reorganizado';

export type ConexaoEstado = 'ok' | 'degraded' | 'down' | 'unknown';

/** O que a tela sabe de um agente (nó da teia do Spider). */
export interface AgenteConhecido {
  slug: string;
  nome: string;
  camada: string;
  status: string;
  ultimoSinal: string | null;
  /** saúde do nó na teia (`preso` = sem sinal há muito) */
  saude?: string;
}

/** O que a tela sabe de uma conexão (linha de `painel.connections`, a tela /conexoes). */
export interface ConexaoConhecida {
  slug: string;
  nome: string;
  estado: ConexaoEstado;
  checadaEm: string | null;
  mensagem: string | null;
}

/** Tudo de que as ligações precisam: o que existe de verdade agora. */
export interface BaseDasLigacoes {
  agentes: ReadonlyMap<string, AgenteConhecido>;
  conexoes: ReadonlyMap<string, ConexaoConhecida>;
  projetos: ReadonlySet<string>;
  logs: LogsDoSpider | null;
  execucoes: readonly ExecucaoDoSpider[];
  /** a última ronda real da VPS (`teia.ronda`) */
  ronda: { em: string; alerta: number; aviso: number; info: number; sondas: ReadonlyArray<{ nome: string; ok: boolean; ms: number | null }> } | null;
  /** o último ciclo da painel-api (`teia.cicloEm`) */
  cicloEm: string | null;
  /** contas ativas, registro de tarefas e custo por conta (`GET spider/reorganizado`); null = ainda não chegou */
  reorganizado: Reorganizado | null;
  /** "agora" em ms (a tela passa Date.now(); os testes fixam) */
  agora: number;
}

export const baseVazia = (): BaseDasLigacoes => ({ agentes: new Map(), conexoes: new Map(), projetos: new Set(), logs: null, execucoes: [], ronda: null, cicloEm: null, reorganizado: null, agora: Date.now() });

export type FonteDoLog = 'execucao-do-spider' | 'mensagem-do-agente' | 'erro-do-agente' | 'eventos-do-agente' | 'pedido-do-spider' | 'checagem-da-conexao' | 'ronda' | 'caso';

export const NOME_DA_FONTE: Record<FonteDoLog, string> = {
  'execucao-do-spider': 'execução do Spider',
  'mensagem-do-agente': 'mensagem do agente',
  'erro-do-agente': 'erro repetido do agente',
  'eventos-do-agente': 'eventos do agente',
  'pedido-do-spider': 'pedido do Spider ao agente',
  'checagem-da-conexao': 'checagem da conexão',
  ronda: 'ronda da VPS',
  caso: 'o que o check achou',
};

export interface LogReal {
  fonte: FonteDoLog;
  /** hora real da entrada (ISO) */
  em: string | null;
  texto: string;
}

export interface ConexaoReal {
  tipo: 'agente' | 'conexao' | 'projeto' | 'maquina';
  /** slug do agente, da conexão ou do projeto */
  id: string;
  rotulo: string;
  /** a tela onde se vê a conexão: /agentes, /conexoes ou o projeto */
  href: string;
  estado: string | null;
  /** por que é essa a conexão (o campo "porque" da regra) */
  porque: string;
}

export interface Ligacao {
  /** o que ela é e por que está ali (dado real que a pôs no lugar) */
  oQueE: string;
  /** os logs reais, o mais novo primeiro (nunca vazio) */
  logs: [LogReal, ...LogReal[]];
  conexao: ConexaoReal;
  /** o próximo passo, dito pelo estado real do caso ou do agente */
  proximo: string;
}

export interface SemLigacao {
  id: string;
  motivo: string;
}

const curto = (t: string, n: number) => {
  const l = t.replace(/\s+/g, ' ').trim();
  return l.length > n ? `${l.slice(0, n - 1)}…` : l;
};
const ms = (iso: string | null) => (iso ? Date.parse(iso) : NaN);
const maisNovoPrimeiro = (a: LogReal, b: LogReal) => (Number.isFinite(ms(b.em)) ? ms(b.em) : -Infinity) - (Number.isFinite(ms(a.em)) ? ms(a.em) : -Infinity);
const normaliza = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

export const hrefDoAgente = (slug: string) => `/agentes?agente=${encodeURIComponent(slug)}`;
export const hrefDaConexao = (slug: string) => `/conexoes?busca=${encodeURIComponent(slug)}`;

/**
 * Qual conexão (da tela /conexoes) cada check mede. É a ligação técnica do check: o prompt do Vega e o cache moram na conta
 * `anthropic-vega`; o Vega lendo repositório é o Cursor; rotinas rodam na painel-api; o conserto vira branch no GitHub.
 */
export const CONEXAO_DO_CHECK: ReadonlyArray<{ re: RegExp; slug: string; porque: string }> = [
  { re: /^(cache_|custo_|prompt_|checagem_cache)/, slug: 'anthropic-vega', porque: 'o prompt e o cache do Vega moram na conta nova da API do Claude' },
  { re: /^checagem_repo-pelo-cursor/, slug: 'cursor', porque: 'o Vega ler o repositório direto é uso do Cursor' },
  { re: /^rotina_/, slug: 'painel-api', porque: 'as rotinas rodam no agendador da painel-api' },
  { re: /^comando_parado/, slug: 'grok-bot', porque: 'o comando é entregue ao agente pelos Grok Bots (conexão grok-bot); o agente citado não está na teia' },
  { re: /^spider_proposta_de_conserto/, slug: 'github', porque: 'o conserto proposto vira a branch spider/<achado> no GitHub' },
  { re: /^(maquina_|servico_|checagem_quebrou)/, slug: 'painel-api', porque: 'as sondas medem a painel-api e a máquina da VPS' },
  { re: /^capacidade_/, slug: 'grok-bot', porque: 'a capacidade é a lotação dos Grok Bots' },
  { re: /^(bug_|caca_|teste_|testes_|lint)/, slug: 'github', porque: 'a caça roda testes do repositório no GitHub' },
  { re: /^(limite_de_conta|latencia_alta)/, slug: 'anthropic-vega', porque: 'limite e latência vêm da API do Claude' },
];

/** O agente citado no detalhe ("... para <nome> parado há 12h", "<nome> (diretor) em ..."), pelo nome de exibição real. */
export function agenteDoTexto(texto: string, base: Pick<BaseDasLigacoes, 'agentes'>): AgenteConhecido | null {
  const t = normaliza(texto);
  let melhor: AgenteConhecido | null = null;
  for (const a of base.agentes.values()) {
    const n = normaliza(a.nome);
    if (n.length < 4) continue;
    if (t.includes(n) && (!melhor || n.length > normaliza(melhor.nome).length)) melhor = a;
  }
  return melhor;
}

/** O agente pelo texto do alvo: slug, nome de exibição ou `<slug>:<algo>`. */
export function agenteDoAlvo(alvo: string | null, base: Pick<BaseDasLigacoes, 'agentes'>): AgenteConhecido | null {
  const bruto = (alvo ?? '').trim();
  if (!bruto) return null;
  for (const p of [bruto, ...bruto.split(/[:|#\s]/).filter(Boolean)]) {
    const a = base.agentes.get(p);
    if (a) return a;
  }
  const n = normaliza(bruto);
  const iguais = [...base.agentes.values()].filter((a) => normaliza(a.nome) === n);
  // dois agentes com o mesmo nome (o bot e o `-b`): o caso é de quem está preso
  return iguais.find((a) => a.saude === 'preso') ?? iguais[0] ?? null;
}

const conexaoDoAgente = (a: AgenteConhecido, porque: string): ConexaoReal => ({ tipo: a.slug === 'spider-vps' ? 'maquina' : 'agente', id: a.slug, rotulo: a.nome, href: hrefDoAgente(a.slug), estado: a.status, porque });
const conexaoDaConexao = (c: ConexaoConhecida, porque: string): ConexaoReal => ({ tipo: 'conexao', id: c.slug, rotulo: c.nome, href: hrefDaConexao(c.slug), estado: c.estado, porque });

export const conexaoDoAgenteReal = conexaoDoAgente;
export const conexaoDaConexaoReal = conexaoDaConexao;

/** O log da checagem de uma conexão (resultado real gravado em `painel.connections.last_check_result`). */
export function logDaConexao(c: ConexaoConhecida): LogReal | null {
  if (!c.checadaEm) return null;
  return { fonte: 'checagem-da-conexao', em: c.checadaEm, texto: `${c.nome}: ${c.estado}${c.mensagem ? ` · ${curto(c.mensagem, 140)}` : ''}` };
}

/** A execução do Spider que fala deste achado ou deste alvo. */
export function execucoesDoCaso(c: Pick<CasoDoSpider, 'check' | 'alvo'>, base: Pick<BaseDasLigacoes, 'execucoes'>): ExecucaoDoSpider[] {
  return base.execucoes.filter((e) => e.achado === c.check && (!c.alvo || !e.alvo || e.alvo === c.alvo || c.alvo.startsWith(e.alvo))).concat(base.execucoes.filter((e) => !!e.branch && e.branch === c.alvo));
}

const logDaExecucao = (e: ExecucaoDoSpider): LogReal => ({ fonte: 'execucao-do-spider', em: e.inicio, texto: `${e.tipo}/${e.achado} (${e.resultado || 'sem resultado'}): ${curto(e.detalhe || e.achado, 160)}` });

/** O próximo passo de um caso: o que o dado diz (conserto escrito, IA em curso ou a próxima varredura). */
export function proximoPassoDoCaso(c: Pick<CasoDoSpider, 'estado' | 'conserto' | 'check'>, execucoes: readonly ExecucaoDoSpider[]): string {
  if (c.check === 'comando_parado') return 'o agente-alvo não está na teia: cancelar ou deixar expirar o comando pendente; a varredura fecha o caso quando ele sair da fila';
  const prop = execucoes.find((e) => e.resultado === 'proposta' && e.branch);
  if (prop?.branch) return `revisar a branch ${prop.branch} (proposta de conserto do Spider) e dar o merge`;
  const f = c.conserto?.trim();
  if (f && f !== 'nenhum') {
    const quem = f === 'ia' ? 'a IA do Spider (abre a conversa quando o caso repete)' : f === 'pedir_log' ? 'o pedido de log ao agente, na próxima ronda' : f === 'spider-vps' ? 'o Spider na VPS (Claude Code, numa branch spider/<achado>)' : f.startsWith('codigo:') ? `conserto por código (${f.slice(7).replace(/_/g, ' ')})` : f;
    return `conserto a cargo de ${curto(quem, 140)}; a varredura fecha o caso quando o problema sumir`;
  }
  if (c.estado === 'em_ia') return 'a IA do Spider está no conserto; o caso fecha sozinho quando a varredura não ver mais o problema';
  return 'a próxima varredura do ciclo (15 min) confere de novo; se o problema sumir, o caso fecha e a aranha volta à estação';
}

/**
 * A ligação de uma aranha de CASO. Log: a execução do Spider sobre o achado, se houver, mais a evidência do caso (o que o
 * check achou e quando viu de novo). Conexão: o agente do alvo, o agente citado no detalhe, o projeto do alvo ou a conexão
 * que o check mede, só se existirem de verdade agora. Sem os dois, `null` (a aranha não é desenhada).
 */
export function ligarCaso(c: Pick<CasoDoSpider, 'chave' | 'check' | 'alvo' | 'detalhe' | 'ultimaVez' | 'primeiraVez' | 'estado' | 'conserto'>, base: BaseDasLigacoes): { ligacao: Ligacao } | { motivo: string } {
  const logs: LogReal[] = execucoesDoCaso(c, base).map(logDaExecucao);
  if (c.detalhe.trim() && (c.ultimaVez || c.primeiraVez)) logs.push({ fonte: 'caso', em: c.ultimaVez ?? c.primeiraVez, texto: curto(c.detalhe, 220) });
  if (!logs.length) return { motivo: 'sem log: o caso não tem detalhe nem execução do Spider' };
  logs.sort(maisNovoPrimeiro);

  let conexao: ConexaoReal | null = null;
  const dono = agenteDoAlvo(c.alvo, base);
  if (dono) conexao = conexaoDoAgente(dono, `o alvo do caso é o agente ${dono.nome}`);
  if (!conexao) {
    const slugProjeto = (c.alvo ?? '').split(/[:/#\s]/)[0] ?? '';
    if (slugProjeto && base.projetos.has(slugProjeto)) conexao = { tipo: 'projeto', id: slugProjeto, rotulo: slugProjeto, href: `/projetos?projeto=${encodeURIComponent(slugProjeto)}`, estado: null, porque: `o alvo do caso é o projeto ${slugProjeto}` };
  }
  if (!conexao) {
    const citado = agenteDoTexto(c.detalhe, base);
    if (citado) conexao = conexaoDoAgente(citado, `o detalhe do caso fala do agente ${citado.nome}`);
  }
  if (!conexao) {
    const regra = CONEXAO_DO_CHECK.find((r) => r.re.test(c.check));
    const conn = regra ? base.conexoes.get(regra.slug) : undefined;
    if (regra && conn) conexao = conexaoDaConexao(conn, regra.porque);
  }
  if (!conexao) return { motivo: `sem conexão: o alvo "${c.alvo ?? ''}" não é agente, projeto nem conexão que exista agora` };
  const oQueE = `Aranha de caso do Spider: o check "${c.check}" achou isto${c.alvo ? ` em ${curto(c.alvo, 60)}` : ''}; ela fica no alvo até o caso fechar (${c.estado === 'em_ia' ? 'conserto em curso' : 'aberto'}).`;
  return { ligacao: { oQueE, logs: logs as Ligacao['logs'], conexao, proximo: proximoPassoDoCaso(c, execucoesDoCaso(c, base)) } };
}

/**
 * Atividade que não vem do dossiê de logs: o Spider gerenciado (Claude Platform) trabalha por `spider_execucoes` (tipo
 * `gerenciado`) e o Atlas é o servidor MCP por onde ele lê tudo, então as execuções das últimas 24 h dele são atividade dos dois.
 */
export function atividadeExtra(slug: string, base: Pick<BaseDasLigacoes, 'execucoes' | 'agora'>): number {
  if (slug !== 'spider-gerenciado' && slug !== 'atlas') return 0;
  return base.execucoes.filter((e) => e.tipo === 'gerenciado' && base.agora - ms(e.inicio) < 24 * 3_600_000).length;
}

/** Logs reais de um agente: mensagens e erros do dossiê, eventos, pedidos do Spider e execuções do Spider gerenciado. */
export function logsDoAgente(slug: string, base: BaseDasLigacoes): LogReal[] {
  const saida: LogReal[] = [];
  const ag = base.logs?.agentes.find((a) => a.slug === slug);
  for (const m of (base.logs?.mensagens ?? []).filter((x) => x.agente === slug).slice(0, 3)) saida.push({ fonte: 'mensagem-do-agente', em: m.em, texto: `${m.autor}: ${curto(m.texto, 160)}` });
  for (const e of (base.logs?.erros ?? []).filter((x) => x.agente === slug).slice(0, 2)) saida.push({ fonte: 'erro-do-agente', em: e.ultima, texto: `erro ×${e.n}: ${curto(e.exemplo, 140)}` });
  if (ag?.ultimoEventoEm) {
    const { info, aviso, erro, critico } = ag.eventos;
    saida.push({ fonte: 'eventos-do-agente', em: ag.ultimoEventoEm, texto: `${info + aviso + erro + critico} eventos nas últimas ${base.logs?.horas ?? 6} h (${erro + critico} com erro) · ${ag.execucoes.total} execuções` });
  }
  if (ag?.ultimoPedidoEm && ag.pedidosDoSpider > 0) saida.push({ fonte: 'pedido-do-spider', em: ag.ultimoPedidoEm, texto: `o Spider pediu log a ${ag.nome} (${ag.pedidosDoSpider}× em 24 h)` });
  // o Spider gerenciado e o Atlas (por onde ele lê tudo) mostram as execuções gerenciadas; a VPS mostra as do Spider por código
  if (slug === 'spider-gerenciado' || slug === 'atlas' || slug === 'spider-vps') {
    for (const e of base.execucoes.filter((x) => (slug === 'spider-vps' ? x.tipo !== 'gerenciado' : x.tipo === 'gerenciado')).slice(0, 2)) saida.push(logDaExecucao(e));
  }
  const conn = base.conexoes.get(slug);
  if (conn) {
    const l = logDaConexao(conn);
    if (l) saida.push(l);
  }
  return saida.sort(maisNovoPrimeiro);
}

/**
 * A ligação de uma aranha de AGENTE: o log real do agente e o próprio agente como conexão (nó da teia; o Atlas é também a
 * conexão `atlas` da tela /conexoes). `tarefa` entra como log quando o agente tem tarefa em execução.
 */
export function ligarAgente(slug: string, base: BaseDasLigacoes, tarefa?: { titulo: string; progresso: number; em: string | null; projeto?: string | null } | null): { ligacao: Ligacao } | { motivo: string } {
  const a = base.agentes.get(slug);
  if (!a) return { motivo: 'sem conexão: o agente não está na teia' };
  const logs = logsDoAgente(slug, base);
  if (tarefa?.em) logs.push({ fonte: 'eventos-do-agente', em: tarefa.em, texto: `tarefa em execução "${curto(tarefa.titulo, 90)}" (${tarefa.progresso}%)` });
  logs.sort(maisNovoPrimeiro);
  if (!logs.length) return { motivo: 'sem log: nenhum evento, mensagem, execução ou pedido do Spider nesta janela' };
  // o Atlas é também a conexão `atlas`; o agente gerenciado roda na Claude Platform (conexão `claude-platform`)
  const conn = base.conexoes.get(slug) ?? (/-gerenciad[oa]$/.test(slug) ? base.conexoes.get('claude-platform') : undefined);
  const conexao: ConexaoReal = conn
    ? conexaoDaConexao(conn, conn.slug === slug ? `${a.nome} é também a conexão ${conn.slug} da tela /conexoes` : `${a.nome} é agente gerenciado: roda na Claude Platform, com a conta da API do Vega`)
    : conexaoDoAgente(a, `${a.nome} é o agente dono do log`);
  const preso = a.status === 'busy' || a.status === 'online';
  const proximo = a.slug === 'atlas' ? 'continuar servindo o Spider gerenciado; a checagem da conexão roda a cada ciclo' : preso ? 'seguir o que está em execução; o Spider confere o log na próxima ronda (5 min)' : 'aguardar a próxima tarefa ou pedido; o Spider vigia o sinal dele';
  const oQueE = slug === 'atlas' || slug === 'spider-gerenciado' ? `${a.nome}: agente real da Claude Platform e do Atlas; a aranha existe porque ele registrou execuções nas últimas 24 h.` : `Aranha do agente ${a.nome} (${a.camada}): ele aparece nos logs desta janela ou tem tarefa em execução.`;
  return { ligacao: { oQueE, logs: logs as Ligacao['logs'], conexao, proximo } };
}

/**
 * A ligação de um PROGRAMA do Spider (a aranha que fica na estação quando não há caso dele): o log real é a última coisa que
 * ele fez (ronda e sondas: a ronda da VPS; auditor: a revisão diária; caça e conserto: `spider_execucoes`; ciclo: o ciclo da
 * painel-api). Todos moram na aplicação da VPS (agente `spider-vps`), menos o ciclo, que mora na conexão `painel-api`.
 */
export function ligarPrograma(modulo: string, base: BaseDasLigacoes): { ligacao: Ligacao } | { motivo: string } {
  const exec = (tipo: string) => base.execucoes.filter((e) => e.tipo === tipo).slice(0, 2).map(logDaExecucao);
  let logs: LogReal[] = [];
  if (modulo === 'ronda' && base.ronda) logs = [{ fonte: 'ronda', em: base.ronda.em, texto: `ronda da VPS: ${base.ronda.alerta} alerta · ${base.ronda.aviso} aviso · ${base.ronda.info} info` }];
  else if (modulo === 'sondas' && base.ronda?.sondas.length) logs = [{ fonte: 'ronda', em: base.ronda.em, texto: `sondas: ${base.ronda.sondas.map((s) => `${s.nome} ${s.ok ? 'ok' : 'FALHOU'}${s.ms !== null ? ` ${s.ms} ms` : ''}`).join(' · ')}` }];
  else if (modulo === 'auditor') logs = exec('revisao');
  else if (modulo === 'caca') logs = exec('caca');
  else if (modulo === 'conserto') logs = exec('conserto');
  else if (modulo === 'ciclo' && base.cicloEm) logs = [{ fonte: 'ronda', em: base.cicloEm, texto: 'ciclo da painel-api: consertos por código e abertura de casos' }];
  if (!logs.length) return { motivo: `sem log: o programa ${modulo} não tem entrada real no banco` };
  const dono = modulo === 'ciclo' ? base.conexoes.get('painel-api') : undefined;
  const vps = base.agentes.get('spider-vps');
  const conexao = dono ? conexaoDaConexao(dono, 'o ciclo roda no agendador da painel-api') : vps ? conexaoDoAgente(vps, `o programa ${modulo} roda na aplicação do Spider na VPS`) : null;
  if (!conexao) return { motivo: 'sem conexão: nem a conexão painel-api nem o agente spider-vps existem agora' };
  logs.sort(maisNovoPrimeiro);
  return { ligacao: { oQueE: `Programa ${modulo} do Spider, em casa na estação: não há caso aberto dele agora.`, logs: logs as Ligacao['logs'], conexao, proximo: modulo === 'ciclo' ? 'o próximo ciclo da painel-api (15 min)' : 'a próxima execução do programa na VPS' } };
}

/** A ligação do Spider mestre: a última ronda real da VPS e as execuções do Spider; a conexão é a máquina (`spider-vps`). */
export function ligarMestre(base: BaseDasLigacoes): { ligacao: Ligacao } | { motivo: string } {
  const logs: LogReal[] = base.execucoes.slice(0, 3).map(logDaExecucao);
  if (base.ronda) logs.push({ fonte: 'ronda', em: base.ronda.em, texto: `ronda da VPS: ${base.ronda.alerta} alerta · ${base.ronda.aviso} aviso · ${base.ronda.info} info` });
  logs.sort(maisNovoPrimeiro);
  if (!logs.length) return { motivo: 'sem log: nenhuma ronda nem execução do Spider' };
  const vps = base.agentes.get('spider-vps');
  const conn = vps ? conexaoDoAgente(vps, 'a aplicação do Spider (auditor constante) roda na VPS') : null;
  if (!conn) return { motivo: 'sem conexão: o agente spider-vps não está na teia' };
  return { ligacao: { oQueE: 'O Spider mestre: a aranha prata que ronda onde há caso aberto, nó preso ou erro nos logs.', logs: logs as Ligacao['logs'], conexao: conn, proximo: 'a próxima ronda da VPS (5 min) e o próximo ciclo da painel-api (15 min)' } };
}
