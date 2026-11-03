// Dados da página /spider: os casos (`GET spider/casos`, tabela `spider_casos` do ciclo da painel-api) e o dossiê de logs
// (`GET spider/dossie`, `painel.spider_logs`). A teia (`GET spider/teia`) vem de components/spider/spider-api.ts.
import { ApiError, apiRequest } from '../../lib/http';
import { mapearReorganizado, type Reorganizado } from './aranhas/reorganizado';
import { type Linha, ehLinha, numero, texto, textoOu } from '../../lib/valores';

export type GravidadeDoCaso = 'alerta' | 'aviso' | 'info';
export type EstadoDoCaso = 'aberto' | 'em_ia' | 'resolvido';

export interface CasoDoSpider {
  chave: string;
  check: string;
  gravidade: GravidadeDoCaso;
  alvo: string | null;
  detalhe: string;
  conserto: string | null;
  repeticoes: number;
  estado: EstadoDoCaso;
  primeiraVez: string | null;
  ultimaVez: string | null;
  threadId: string | null;
  resolvidoEm: string | null;
}

const lista = (d: unknown): Linha[] => (Array.isArray(d) ? d.filter(ehLinha) : []);

export function mapearCasos(d: unknown): CasoDoSpider[] {
  const itens = Array.isArray(d) ? d : ehLinha(d) && Array.isArray(d.items) ? d.items : [];
  return itens.filter(ehLinha).map((c) => {
    const g = texto(c.gravidade);
    const e = texto(c.estado);
    return {
      chave: textoOu(c.chave, ''),
      check: textoOu(c.check_nome, textoOu(c.check, 'achado')),
      gravidade: g === 'alerta' || g === 'info' ? g : 'aviso',
      alvo: texto(c.alvo),
      detalhe: textoOu(c.detalhe, ''),
      conserto: texto(c.conserto),
      repeticoes: numero(c.repeticoes) ?? 1,
      estado: e === 'em_ia' || e === 'resolvido' ? e : 'aberto',
      primeiraVez: texto(c.primeira_vez),
      ultimaVez: texto(c.ultima_vez),
      threadId: texto(c.thread_id),
      resolvidoEm: texto(c.resolvido_em),
    };
  });
}

export interface AgenteDoLog {
  slug: string;
  nome: string;
  camada: string;
  tipo: string;
  status: string;
  ultimoSinal: string | null;
  eventos: { info: number; aviso: number; erro: number; critico: number };
  ultimoEventoEm: string | null;
  execucoes: { total: number; erro: number; bloqueadas: number; limite: number };
  mensagens: number;
  ultimaMensagemEm: string | null;
  pedidosDoSpider: number;
  ultimoPedidoEm: string | null;
}

export interface FilaDoLog {
  alvo: string;
  nome: string;
  abertos: number;
  aceitos: number;
  feitos: number;
  falhos: number;
  aceiteP50: number | null;
  aceiteP95: number | null;
  conclusaoP50: number | null;
  conclusaoP95: number | null;
  maisAntigoMin: number | null;
}

export interface ErroRepetido {
  agente: string;
  n: number;
  exemplo: string;
  primeira: string | null;
  ultima: string | null;
}

export interface PedidoRepetido {
  agente: string;
  n: number;
  autor: string;
  trecho: string;
}

export interface ParalelismoDoBot {
  bot: string;
  nome: string;
  abertos: number;
  agentes: number;
  ociosos: number;
  ocupados: number;
}

export interface RegraSuspeita {
  fonte: string;
  titulo: string;
  trecho: string;
}

export interface MensagemDoAgente {
  em: string | null;
  agente: string;
  autor: string;
  texto: string;
}

export interface LogsDoSpider {
  horas: number;
  agentes: AgenteDoLog[];
  filas: FilaDoLog[];
  erros: ErroRepetido[];
  repetidos: PedidoRepetido[];
  paralelismo: ParalelismoDoBot[];
  regras: RegraSuspeita[];
  mensagens: MensagemDoAgente[];
}

const n0 = (v: unknown) => numero(v) ?? 0;

export function mapearLogs(d: unknown): LogsDoSpider {
  const o = ehLinha(d) ? d : {};
  const janela = ehLinha(o.janela) ? o.janela : {};
  return {
    horas: n0(janela.horas) || 6,
    agentes: lista(o.agentes).map((a) => {
      const ev = ehLinha(a.eventos) ? a.eventos : {};
      const ex = ehLinha(a.execucoes) ? a.execucoes : {};
      return {
        slug: textoOu(a.slug, ''), nome: textoOu(a.nome, textoOu(a.slug, '')), camada: textoOu(a.camada, ''), tipo: textoOu(a.tipo, ''), status: textoOu(a.status, ''),
        ultimoSinal: texto(a.ultimo_sinal),
        eventos: { info: n0(ev.info), aviso: n0(ev.aviso), erro: n0(ev.erro), critico: n0(ev.critico) },
        ultimoEventoEm: texto(a.ultimo_evento_em),
        execucoes: { total: n0(ex.total), erro: n0(ex.erro), bloqueadas: n0(ex.bloqueadas), limite: n0(ex.limite) },
        mensagens: n0(a.mensagens_do_agente), ultimaMensagemEm: texto(a.ultima_mensagem_em),
        pedidosDoSpider: n0(a.pedidos_do_spider_24h), ultimoPedidoEm: texto(a.ultimo_pedido_do_spider_em),
      };
    }),
    filas: lista(o.filas).map((f) => ({
      alvo: textoOu(f.alvo, ''), nome: textoOu(f.nome, textoOu(f.alvo, '')), abertos: n0(f.abertos), aceitos: n0(f.aceitos), feitos: n0(f.feitos), falhos: n0(f.falhos),
      aceiteP50: numero(f.aceite_p50_s), aceiteP95: numero(f.aceite_p95_s), conclusaoP50: numero(f.conclusao_p50_s), conclusaoP95: numero(f.conclusao_p95_s), maisAntigoMin: numero(f.mais_antigo_aberto_min),
    })),
    erros: lista(o.erros_repetidos).map((e) => ({ agente: textoOu(e.agente, '?'), n: n0(e.n), exemplo: textoOu(e.exemplo, textoOu(e.chave, '')), primeira: texto(e.primeira), ultima: texto(e.ultima) })),
    repetidos: lista(o.repetidos).map((r) => ({ agente: textoOu(r.agente, '?'), n: n0(r.n), autor: textoOu(r.autor, ''), trecho: textoOu(r.trecho, '') })),
    paralelismo: lista(o.paralelismo).map((p) => ({ bot: textoOu(p.bot, ''), nome: textoOu(p.nome, textoOu(p.bot, '')), abertos: n0(p.abertos), agentes: n0(p.agentes), ociosos: n0(p.ociosos), ocupados: n0(p.ocupados) })),
    regras: lista(o.regras_suspeitas).filter((r) => textoOu(r.fonte, '').startsWith('memoria:')).map((r) => ({ fonte: textoOu(r.fonte, ''), titulo: textoOu(r.titulo, textoOu(r.chave, '')), trecho: textoOu(r.trecho, '') })),
    mensagens: lista(o.mensagens).map((m) => ({ em: texto(m.em), agente: textoOu(m.agente, '?'), autor: textoOu(m.autor, ''), texto: textoOu(m.texto, '') })),
  };
}

/** Uma execução do Spider (`painel.spider_execucoes`): caça, conserto, revisão, construção e o Spider gerenciado. */
export interface ExecucaoDoSpider {
  id: string;
  tipo: string;
  achado: string;
  alvo: string | null;
  resultado: string;
  detalhe: string;
  inicio: string | null;
  duracaoMs: number | null;
  sessao: string | null;
  branch: string | null;
}

export function mapearExecucoes(d: unknown): ExecucaoDoSpider[] {
  const itens = Array.isArray(d) ? d : ehLinha(d) && Array.isArray(d.items) ? d.items : [];
  return itens.filter(ehLinha).map((e) => ({
    id: textoOu(e.id, ''),
    tipo: textoOu(e.tipo, ''),
    achado: textoOu(e.achado, ''),
    alvo: texto(e.alvo),
    resultado: textoOu(e.resultado, ''),
    detalhe: textoOu(e.detalhe, ''),
    inicio: texto(e.inicio),
    duracaoMs: numero(e.duracao_ms),
    sessao: texto(e.sessao),
    branch: texto(e.branch),
  }));
}

/** `GET spider/reorganizado`: contas ativas, registro de tarefas abertas e custo por conta (só leitura). */
export async function buscarReorganizado(signal?: AbortSignal): Promise<Reorganizado> {
  return mapearReorganizado(await apiRequest<unknown>('spider/reorganizado', { signal }));
}

/** `GET spider/execucoes`: as últimas execuções do Spider (o log que a aranha mostra). */
export async function buscarExecucoes(signal?: AbortSignal): Promise<ExecucaoDoSpider[]> {
  return mapearExecucoes(await apiRequest<unknown>('spider/execucoes?limite=60', { signal }));
}

export async function buscarCasos(signal?: AbortSignal): Promise<CasoDoSpider[]> {
  return mapearCasos(await apiRequest<unknown>('spider/casos', { signal }));
}

/** O dossiê vem junto da teia (`spider/teia?logs=1`, campo `dossie`): é o caminho que a Vercel repassa. */
export async function buscarLogs(horas = 6, signal?: AbortSignal): Promise<LogsDoSpider> {
  const r = await apiRequest<unknown>(`spider/teia?horas=24&logs=1&janela=${horas}`, { signal });
  if (!ehLinha(r) || !ehLinha(r.dossie)) throw new ApiError('O servidor ainda não devolve o dossiê de logs.', { status: 404, code: 'not_found' });
  return mapearLogs(r.dossie);
}

/** O que o botão "Rodar o ciclo agora" devolve (consertos feitos e casos abertos). */
export async function rodarCiclo(): Promise<{ consertos: number; casosAbertos: number }> {
  const r = await apiRequest<unknown>('spider/ciclo', { method: 'POST', json: {} });
  const o = ehLinha(r) ? r : {};
  return { consertos: Array.isArray(o.consertos) ? o.consertos.length : 0, casosAbertos: numero(o.casos_abertos) ?? 0 };
}
