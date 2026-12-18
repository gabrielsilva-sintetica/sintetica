'use client';

// O cartão de quem é, ao passar o mouse (no toque e no teclado, no foco) numa seção, planeta, estação, nave ou serviço da
// galáxia. Pedido do Gabriel (31/10): "passo o mouse e não tenho ainda o painel na nossa identidade visual, não vejo nada,
// só desenhos genéricos! Precisa fazer sentido de verdade". Substitui o <title> nativo: o mesmo vidro escuro, a mesma
// tipografia e as mesmas faixas do cartão dos agentes (CartaoFlutuante.tsx, galaxia.module.css) e o dado real: o que é, de
// quem é, o que está sendo feito ali agora e o que foi feito por último. Os montadores ficam aqui, um por tipo de corpo.
import React, { createContext, useContext } from 'react';
import { Boxes, Bot, Construction, Cpu, DoorOpen, Globe, LayoutDashboard, Package, Server, Smartphone } from 'lucide-react';
import { IconeDaPeca } from '../../../components/pecas/IconeDaPeca';
import { usePosicaoDoCartao, type PosicaoCartao } from './CartaoFlutuante';
import { NOME_DO_TIPO, haQuanto, type AgenteDaFrota, type SecaoDoProjeto } from './frota-api';
import { todosOsCorpos, type Especialista, type EstacaoDoVega, type Planeta, type SecaoNoPlaneta, type Sede, type Servico } from './galaxia';
import type { EstadoDoServico } from './useConexoesDosServicos';
import { trabalhandoAgora, type Passagem } from './rastros';
import { linhasDaReorganizacao, seloVivoDoAgente, type AgenteDoSelo } from '../../spider/aranhas/reorganizado';
import type { BaseDasLigacoes } from '../../spider/aranhas/ligacoes';
import estilos from './galaxia.module.css';

type Status = AgenteDaFrota['status'];

/** Quem mostra o cartão (GalaxiaDaFrota): `mostrar` recebe a chave do corpo (`planeta:<chave>`, `secao:<corpo>`,
 *  `nave:<chave>`, `acao:<slug>`, `servico:<id>`...) e o ponto do ponteiro. Sem provedor, nada acontece. */
export const CartaoDosCorpos = createContext<{
  /** `conteudo`: o cartão já montado por quem tem o dado (o rastro do Git); sem ele, a galáxia monta pela chave */
  mostrar: (chave: string, e: { clientX: number; clientY: number }, conteudo?: ConteudoDoCartao) => void;
  esconder: () => void;
}>({
  mostrar: () => {},
  esconder: () => {},
});

/** Os eventos de mouse e foco que mostram e escondem o cartão de um corpo. */
export function useEventosDoCartao(chave: string, conteudo?: ConteudoDoCartao) {
  const { mostrar, esconder } = useContext(CartaoDosCorpos);
  // o corpo de dentro ganha do de fora (o agente agindo no chão do planeta, não o planeta)
  return {
    onMouseMove: (e: React.MouseEvent) => {
      e.stopPropagation();
      mostrar(chave, e, conteudo);
    },
    onMouseLeave: () => esconder(),
    onFocus: (e: React.FocusEvent<Element>) => {
      e.stopPropagation();
      const q = e.currentTarget.getBoundingClientRect();
      mostrar(chave, { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 }, conteudo);
    },
    onBlur: () => esconder(),
  };
}

const VERBO_PASSADO: Record<Passagem['gesto'], string> = { repensar: 'repensou', reconstruir: 'reconstruiu', pintar: 'pintou' };
const VERBO_AGORA: Record<Passagem['gesto'], string> = { repensar: 'repensando', reconstruir: 'reconstruindo', pintar: 'pintando' };

/** A passagem do Git ou de uma execução numa seção (rastros.ts): quem, o que fez, quando, telas, arquivos e branch. */
export function cartaoDaPassagem(p: Passagem, agoraMesmo: boolean, secao: string): ConteudoDoCartao {
  const linhas: Array<[string, string]> = [];
  if (p.telas.length) linhas.push(['Telas', p.telas.join(', ')]);
  if (p.commits) linhas.push(['Commits', `${p.commits} · ${plural(p.nArquivos, 'arquivo', 'arquivos')}`]);
  if (p.arquivos.length) linhas.push(['Arquivos', p.arquivos.slice(0, 4).join(', ')]);
  if (p.branch) linhas.push(['Branch', `${p.branch}${p.sha ? ` · ${p.sha.slice(0, 8)}` : ''}`]);
  const feito = [p.resumo, ...p.assuntos.filter((x) => x !== p.resumo)].slice(0, 2).join(' · ');
  return {
    chave: `passagem:${p.id}`,
    icone: <IconeDaPeca id={p.camada === 'worker' ? 'worker' : p.especialista ? 'satelite' : 'cruzador'} tamanho={16} />,
    nome: p.quem,
    subtitulo: `${p.origem === 'commit' ? 'Pelo Git' : 'Execução'} em ${secao}${p.especialista ? ` · ${p.especialista}` : ''}`,
    estado: agoraMesmo ? { rotulo: VERBO_AGORA[p.gesto], status: 'busy' } : { rotulo: VERBO_PASSADO[p.gesto], status: 'idle' },
    agora: agoraMesmo ? [feito || `${VERBO_AGORA[p.gesto]} ${secao}`] : null,
    ultimo: { texto: feito || `${p.quem} ${VERBO_PASSADO[p.gesto]} ${secao}`, quando: new Date(p.fim).toISOString() },
    linhas,
  };
}

export interface ConteudoDoCartao {
  chave: string;
  icone: React.ReactNode;
  nome: string;
  /** o que é e de quem é */
  subtitulo: string;
  estado: { rotulo: string; status: Status };
  /** o que está sendo feito ali agora (null = nada em execução) */
  agora: string[] | null;
  /** o que foi feito por último */
  ultimo: { texto: string; quando: string | null } | null;
  porque?: string | null;
  linhas: Array<[string, string]>;
  /** o que o clique faz (só no cartão, nunca fixo na galáxia) */
  dica?: string | null;
}

export const NOME_DO_TIPO_DA_SECAO: Record<SecaoDoProjeto['tipo'], string> = {
  admin: 'Admin',
  app: 'App',
  site: 'Site',
  api: 'API',
  portal: 'Portal',
  module: 'Módulo',
  agent: 'Agente',
  package: 'Pacote',
  infra: 'Infraestrutura',
};
export const NOME_DA_ESCALA: Record<SecaoNoPlaneta['escala'], string> = { regiao: 'região', cidade: 'cidade', complexo: 'complexo', obra: 'obra' };
export const NOME_DO_DEPLOY: Record<string, string> = {
  vercel: 'Vercel',
  fly: 'Fly.io',
  docker: 'Docker',
  expo: 'Expo',
  android: 'Android',
  instalador_windows: 'Instalador do Windows',
};
export const NOME_DO_ESTADO_DA_EXECUCAO: Record<string, string> = {
  started: 'começou',
  working: 'trabalhando',
  waiting: 'esperando',
  blocked: 'travada',
  limit_reached: 'no limite',
  error: 'com erro',
  finished: 'terminada',
};

export function IconeDaSecao({ tipo, obra, tamanho = 16 }: { tipo: SecaoDoProjeto['tipo']; obra?: boolean; tamanho?: number }) {
  const p = { size: tamanho, 'aria-hidden': true } as const;
  if (obra) return <Construction {...p} />;
  switch (tipo) {
    case 'admin':
      return <LayoutDashboard {...p} />;
    case 'app':
      return <Smartphone {...p} />;
    case 'site':
      return <Globe {...p} />;
    case 'api':
      return <Server {...p} />;
    case 'portal':
      return <DoorOpen {...p} />;
    case 'agent':
      return <Bot {...p} />;
    case 'package':
      return <Package {...p} />;
    case 'infra':
      return <Cpu {...p} />;
    default:
      return <Boxes {...p} />;
  }
}

export const paraSelo = (a: AgenteDaFrota): AgenteDoSelo => ({ slug: a.slug, nome: a.nome, tipo: a.tipo, status: a.status, onde: a.onde, conta: a.conta });
export const dataBr = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('pt-BR') : null);
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const oQueFaz = (a: AgenteDaFrota) => `${a.nome}: ${a.execucao?.resumo ?? (a.execucao ? NOME_DO_ESTADO_DA_EXECUCAO[a.execucao.estado] ?? a.execucao.estado : 'trabalhando')}`;

/** As passagens (rastros.ts: commits das últimas 48 h e execuções marcadas) desta seção, da mais recente. */
export function passagensDaSecao(b: SecaoNoPlaneta, rastros: Passagem[] = []): Passagem[] {
  return rastros.filter((p) => b.corpo === `secoes/${p.projeto}--${p.secao}`).sort((x, y) => y.fim - x.fim);
}
export const agoraNaPassagem = (p: Passagem, agora = Date.now()) => p.aberta || trabalhandoAgora(p, agora);
const oQueFazNaPassagem = (p: Passagem) => `${p.quem}: ${p.resumo || VERBO_AGORA[p.gesto]}${p.origem === 'commit' ? ' (commitando)' : ''}`;

/** O estado da seção: trabalhando (agente ou chat commitando nela agora), com código mexido nos 30 dias, parada ou obra. */
export function estadoDaSecao(b: SecaoNoPlaneta, rastros: Passagem[] = []): ConteudoDoCartao['estado'] {
  if (b.ativo || passagensDaSecao(b, rastros).some((p) => agoraNaPassagem(p))) return { rotulo: 'trabalhando', status: 'busy' };
  if (b.s.estado === 'planned') return { rotulo: 'obra', status: 'offline' };
  if (b.s.estado === 'active') return { rotulo: 'ativa', status: 'online' };
  return { rotulo: 'parada', status: 'idle' };
}

/** O que acontece na seção agora: os agentes dela com execução aberta e os chats commitando nela (Git, há menos de 20
 *  min); sem eles, a contagem de execuções abertas. */
export function agoraNaSecao(b: SecaoNoPlaneta, agentes: AgenteDaFrota[], rastros: Passagem[] = []): string[] | null {
  const aqui = agentes.filter((a) => b.agentes.includes(a.slug) && (a.status === 'busy' || a.execucao)).map(oQueFaz);
  const doGit = passagensDaSecao(b, rastros)
    .filter((p) => agoraNaPassagem(p) && !aqui.some((t) => t.startsWith(`${p.quem}:`)))
    .map(oQueFazNaPassagem);
  const tudo = [...aqui, ...doGit];
  if (tudo.length) return tudo.slice(0, 3);
  if (b.s.execucoesAbertas > 0) return [`${plural(b.s.execucoesAbertas, 'execução aberta', 'execuções abertas')} nesta seção`];
  return null;
}

/** O que foi feito por último na seção: o mais recente entre a última execução e a última passagem do Git; sem elas, o
 *  último commit da varredura. */
export function ultimoNaSecao(b: SecaoNoPlaneta, rastros: Passagem[] = []): ConteudoDoCartao['ultimo'] {
  const candidatos: Array<{ texto: string; quando: string }> = [];
  const r = b.s.ultimasExecucoes[0];
  if (r) {
    const quem = r.agente?.nome ?? (r.ferramenta ? NOME_DO_TIPO[r.ferramenta] ?? r.ferramenta : null);
    const quando = r.visto ?? r.fim ?? r.inicio;
    if (quando) candidatos.push({ texto: [quem, r.resumo ?? NOME_DO_ESTADO_DA_EXECUCAO[r.estado] ?? r.estado].filter(Boolean).join(': '), quando });
  }
  const p = passagensDaSecao(b, rastros)[0];
  if (p) candidatos.push({ texto: `${p.quem}: ${p.resumo || VERBO_PASSADO[p.gesto]}`, quando: new Date(p.fim).toISOString() });
  candidatos.sort((x, y) => Date.parse(y.quando) - Date.parse(x.quando));
  if (candidatos[0]) return candidatos[0];
  if (b.s.ultimoCommit) return { texto: `Último commit nas pastas ${b.s.pastas.join(' + ') || 'da seção'}`, quando: b.s.ultimoCommit };
  return null;
}

export function cartaoDaSecao(b: SecaoNoPlaneta, projeto: string, agentes: AgenteDaFrota[], rastros: Passagem[] = []): ConteudoDoCartao {
  const s = b.s;
  const linhas: Array<[string, string]> = [];
  if (s.origem === 'repo') {
    if (s.pastas.length) linhas.push(['Pastas', s.pastas.join(' + ')]);
    linhas.push(['Código', `${s.commits ?? 0} commits · ${s.arquivos ?? 0} arquivos`]);
    linhas.push(['Últimos 30 dias', plural(s.commits30d ?? 0, 'commit', 'commits')]);
  } else linhas.push(['Origem', 'contexto do cliente (ainda sem código)']);
  if (s.deploy.length) linhas.push(['Deploy', s.deploy.map((d) => NOME_DO_DEPLOY[d] ?? d).join(' · ')]);
  if (b.agentes.length) linhas.push(['Agentes', plural(b.agentes.length, 'trabalha aqui', 'trabalham aqui')]);
  return {
    chave: b.corpo,
    icone: <IconeDaSecao tipo={s.tipo} obra={b.escala === 'obra'} />,
    nome: s.nome,
    subtitulo: `${NOME_DO_TIPO_DA_SECAO[s.tipo]} de ${projeto} · ${NOME_DA_ESCALA[b.escala]}`,
    estado: estadoDaSecao(b, rastros),
    agora: agoraNaSecao(b, agentes, rastros),
    ultimo: ultimoNaSecao(b, rastros),
    porque: s.resumo ?? b.porque,
    linhas,
    dica: 'Clique para abrir esta seção no painel, sem mexer na câmera',
  };
}

/** O mais recente entre a última mensagem dos agentes, a última execução e a última passagem do Git das seções. */
function ultimoNoProjeto(agentes: AgenteDaFrota[], secoes: SecaoNoPlaneta[] = [], rastros: Passagem[] = []): ConteudoDoCartao['ultimo'] {
  const candidatos: Array<{ texto: string; quando: string }> = [];
  for (const a of agentes) if (a.ultimaMensagem?.em) candidatos.push({ texto: `${a.nome}: ${a.ultimaMensagem.texto}`, quando: a.ultimaMensagem.em });
  for (const b of secoes) {
    const u = ultimoNaSecao(b, rastros);
    if (u?.quando && (b.s.ultimasExecucoes.length || passagensDaSecao(b, rastros).length)) candidatos.push({ texto: `${b.s.nome} · ${u.texto}`, quando: u.quando });
  }
  candidatos.sort((x, y) => Date.parse(y.quando) - Date.parse(x.quando));
  return candidatos[0] ?? null;
}

const agoraDosAgentes = (agentes: AgenteDaFrota[]) => {
  const ativos = agentes.filter((a) => a.status === 'busy' || a.execucao);
  return ativos.length ? ativos.slice(0, 3).map(oQueFaz) : null;
};

/** O que acontece no projeto agora: os agentes dele e os chats commitando nas seções dele. */
export function agoraNoProjeto(agentes: AgenteDaFrota[], secoes: SecaoNoPlaneta[] = [], rastros: Passagem[] = []): string[] | null {
  const tudo = [...(agoraDosAgentes(agentes) ?? [])];
  for (const b of secoes)
    for (const p of passagensDaSecao(b, rastros))
      if (agoraNaPassagem(p) && !tudo.some((t) => t.startsWith(`${p.quem}:`))) tudo.push(`${b.s.nome} · ${oQueFazNaPassagem(p)}`);
  return tudo.length ? tudo.slice(0, 3) : null;
}

export function cartaoDoPlaneta(p: Planeta, dono: string | null, rastros: Passagem[] = []): ConteudoDoCartao {
  const agentes = todosOsCorpos(p.luas).map((l) => l.a);
  const secoes = p.secoes ?? [];
  const linhas: Array<[string, string]> = [['Agentes', plural(agentes.length, 'agente', 'agentes')]];
  if (secoes.length) linhas.push(['Seções', secoes.map((b) => b.s.nome).join(' · ')]);
  if (p.fluxo) linhas.push(['Rota', p.fluxo === 'ida' ? 'pedido do Vega indo' : 'resultado voltando ao Vega']);
  return {
    chave: `planeta:${p.chave}`,
    icone: <IconeDaPeca id={p.forma === 'estacao' ? 'estacao' : 'planeta'} tamanho={16} />,
    nome: p.nome,
    subtitulo: `${p.forma === 'estacao' ? 'Estação' : 'Planeta'} · ${dono ?? (p.forma === 'estacao' ? 'projeto da Sintetica' : 'projeto de cliente')}`,
    estado:
      p.ativo || secoes.some((b) => estadoDaSecao(b, rastros).status === 'busy')
        ? { rotulo: 'trabalhando', status: 'busy' }
        : p.vazio
          ? { rotulo: 'sem agente', status: 'offline' }
          : { rotulo: 'parado', status: 'idle' },
    agora: agoraNoProjeto(agentes, secoes, rastros),
    ultimo: ultimoNoProjeto(agentes, secoes, rastros),
    porque: p.porque,
    linhas,
    dica: 'Clique para abrir o projeto no painel',
  };
}

const NOME_DA_CAMADA: Record<string, string> = {
  worker: 'Worker',
  fabrica: 'Fábrica',
  agente: 'Agente',
  gerente: 'Gerente',
  diretor: 'Diretor',
  sol: 'Vega',
};

/** Um agente agindo numa seção (AcaoNaSecao): quem é, onde, o que faz agora e o que fez por último. */
export function cartaoDoAgenteEmAcao(
  acao: { slug: string; nome: string; camada: string; fase: string; secao: string | null; especialista: string | null },
  a: AgenteDaFrota | null,
  verbo: string,
  projeto: string,
  secao: string | null,
): ConteudoDoCartao {
  const onde = secao ? `${secao} de ${projeto}` : projeto;
  const linhas: Array<[string, string]> = [['Onde', onde]];
  if (a?.pai) linhas.push(['Comandado por', a.pai.nome]);
  if (a?.execucao?.branch) linhas.push(['Branch', a.execucao.branch]);
  if (a?.conta) linhas.push(['Conta', a.conta]);
  return {
    chave: `acao:${acao.slug}`,
    icone: <IconeDaPeca id={acao.camada === 'worker' ? 'worker' : acao.camada === 'fabrica' ? 'estaleiro' : 'satelite'} tamanho={16} />,
    nome: a?.nome ?? acao.nome,
    subtitulo: [NOME_DA_CAMADA[acao.camada] ?? acao.camada, a ? NOME_DO_TIPO[a.tipo] ?? a.tipo : null, acao.especialista].filter(Boolean).join(' · '),
    estado: acao.fase === 'partindo' ? { rotulo: 'terminou', status: 'idle' } : { rotulo: verbo, status: 'busy' },
    agora: acao.fase === 'partindo' ? null : [a?.execucao?.resumo ?? `${verbo[0]!.toUpperCase()}${verbo.slice(1)} ${onde}`],
    ultimo: a?.ultimaMensagem ? { texto: a.ultimaMensagem.texto, quando: a.ultimaMensagem.em } : null,
    porque: a?.descricao ?? null,
    linhas,
  };
}

/** De quem é o projeto (`projects.kind`). */
export const NOME_DO_TIPO_DO_PROJETO: Record<string, string> = {
  client: 'projeto de cliente',
  internal: 'projeto interno da Sintetica',
  product: 'produto da Sintetica',
};

export function cartaoDoSol(agentes: AgenteDaFrota[], base?: BaseDasLigacoes): ConteudoDoCartao {
  const ativos = agentes.filter((a) => a.status === 'busy');
  // o que foi reorganizado: Claude Platform, Atlas, contas do Grok, custo por conta e registro de tarefas (só dado real)
  const reorg = base ? linhasDaReorganizacao(agentes.map(paraSelo), base) : null;
  return {
    chave: 'sol',
    icone: <IconeDaPeca id="sol" tamanho={16} />,
    nome: 'Vega',
    subtitulo: 'Sol · o cérebro do painel da Sintetica',
    estado: ativos.length ? { rotulo: 'frota trabalhando', status: 'busy' } : { rotulo: 'no ar', status: 'online' },
    agora: agoraDosAgentes(agentes),
    ultimo: ultimoNoProjeto(agentes),
    porque: reorg?.porque ?? null,
    linhas: [
      ['Frota', plural(agentes.length, 'agente', 'agentes')],
      ['Trabalhando', String(ativos.length)],
      ...(reorg?.linhas ?? []),
    ],
    dica: 'Clique para conversar com o Vega',
  };
}

export function cartaoDaSede(sede: Sede): ConteudoDoCartao {
  const agentes = todosOsCorpos(sede.luas).map((l) => l.a);
  return {
    chave: 'sede',
    icone: <IconeDaPeca id="estacao" tamanho={16} />,
    nome: 'Sede da Sintetica',
    subtitulo: `${sede.nome} · o próprio painel`,
    estado: sede.ativo ? { rotulo: 'trabalhando', status: 'busy' } : { rotulo: 'no ar', status: 'online' },
    agora: agoraDosAgentes(agentes),
    ultimo: ultimoNoProjeto(agentes),
    porque: sede.porque,
    linhas: [
      ['Agentes', plural(agentes.length, 'agente', 'agentes')],
      ['Naves para', plural(sede.destinos.length, 'projeto', 'projetos')],
    ],
    dica: 'Clique para abrir a sede no painel',
  };
}

export function cartaoDaNave(p: Planeta, rastros: Passagem[] = []): ConteudoDoCartao {
  const agentes = todosOsCorpos(p.luas).map((l) => l.a);
  return {
    chave: `nave:${p.chave}`,
    icone: <IconeDaPeca id="nave" tamanho={16} />,
    nome: `Nave da rota ${p.nome}`,
    subtitulo: p.fluxo === 'volta' ? `${p.nome} → Vega · resultado voltando` : `Vega → ${p.nome} · pedido indo`,
    estado: p.ativo ? { rotulo: 'em voo', status: 'busy' } : { rotulo: 'em rota', status: 'online' },
    agora: agoraNoProjeto(agentes, p.secoes, rastros),
    ultimo: ultimoNoProjeto(agentes, p.secoes, rastros),
    linhas: [['Destino', `${p.nome} · ${plural(agentes.length, 'agente', 'agentes')}`]],
    dica: 'Clique para ouvir a conversa da rota',
  };
}

export function cartaoDaEstacaoDoVega(e: EstacaoDoVega, nomeDe: (chave: string) => string): ConteudoDoCartao {
  return {
    chave: e.id,
    icone: <IconeDaPeca id="estacao-vega" tamanho={16} />,
    nome: 'Estação de comando do Vega',
    subtitulo: 'Vega · manda os pedidos e recebe os resultados',
    estado: e.destinos.length ? { rotulo: 'com tráfego', status: 'busy' } : { rotulo: 'em espera', status: 'idle' },
    agora: e.destinos.length ? e.destinos.map((d) => `Nave para ${nomeDe(d)}`) : null,
    ultimo: null,
    porque: e.porque,
    linhas: [['Naves para', plural(e.destinos.length, 'planeta', 'planetas')]],
  };
}

export function cartaoDoEspecialista(e: Especialista, base?: BaseDasLigacoes): ConteudoDoCartao {
  const agentes = todosOsCorpos(e.luas).map((l) => l.a);
  // a versão gerenciada dele (Claude Platform): estado vivo e último log reais
  const gerenciados = base ? agentes.filter((a) => a.tipo === 'panel_agent').map((a) => ({ a, s: seloVivoDoAgente(paraSelo(a), base) })).filter((x) => x.s) : [];
  return {
    chave: `especialista:${e.slug}`,
    icone: <IconeDaPeca id="satelite" tamanho={16} />,
    nome: e.nome,
    subtitulo: e.narrativa ?? 'Especialista',
    estado: e.status === 'homologado' ? (e.ativo ? { rotulo: 'trabalhando', status: 'busy' } : { rotulo: 'homologado', status: 'online' }) : { rotulo: 'em homologação', status: 'idle' },
    agora: agoraDosAgentes(agentes),
    ultimo: ultimoNoProjeto(agentes),
    porque: e.porque,
    linhas: [['Agentes', plural(agentes.length, 'agente', 'agentes')], ...gerenciados.map(({ a, s }): [string, string] => [a.nome, `${s!.rotulo}${s!.ultimo ? ` · ${s!.ultimo.texto}` : ''}`])],
  };
}

const NOME_DA_CONEXAO: Record<EstadoDoServico['status'], string> = { ok: 'no ar', degraded: 'lenta', down: 'fora do ar', unknown: 'sem verificação' };

export function cartaoDoServico(sv: Servico, estado: EstadoDoServico | undefined): ConteudoDoCartao {
  const linhas: Array<[string, string]> = [];
  if (estado?.latenciaMs != null) linhas.push(['Latência', `${estado.latenciaMs} ms`]);
  return {
    chave: `servico:${sv.id}`,
    icone: <IconeDaPeca id="estacao" tamanho={16} />,
    nome: sv.nome,
    subtitulo: `Serviço da sede · ${sv.papel}`,
    estado: !estado
      ? { rotulo: 'sem verificação', status: 'offline' }
      : { rotulo: NOME_DA_CONEXAO[estado.status], status: estado.status === 'ok' ? 'online' : estado.status === 'down' ? 'error' : estado.status === 'degraded' ? 'busy' : 'offline' },
    agora: estado && estado.status !== 'down' ? ['Nave levando pedidos e trazendo respostas da sede'] : null,
    ultimo: estado?.verificadoEm ? { texto: `Conexão verificada: ${NOME_DA_CONEXAO[estado.status]}`, quando: estado.verificadoEm } : null,
    linhas,
  };
}

/** O cartão na tela, perto do ponteiro. Não pega o mouse: o corpo embaixo continua respondendo. */
export function CartaoDoCorpo({
  conteudo,
  posicao,
  containerRef,
}: {
  conteudo: ConteudoDoCartao;
  posicao: PosicaoCartao;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { cardRef, coords } = usePosicaoDoCartao(posicao, containerRef);
  const c = conteudo;
  return (
    <div ref={cardRef} className={estilos.cartaoFlutuante} style={{ left: `${coords.left}px`, top: `${coords.top}px` }} role="tooltip" aria-live="polite" data-cartao={c.chave}>
      <header className={estilos.cartaoCabecalho}>
        <div className={estilos.cartaoLogo}>{c.icone}</div>
        <div className={estilos.cartaoTitulos}>
          <h4 className={estilos.cartaoNome}>{c.nome}</h4>
          <span className={estilos.cartaoSubtitulo}>{c.subtitulo}</span>
        </div>
        <span className={estilos.cartaoBadge} data-status={c.estado.status}>
          <span className={estilos.cartaoPonto} data-status={c.estado.status} aria-hidden="true" />
          {c.estado.rotulo}
        </span>
      </header>
      <div className={estilos.cartaoCorpo}>
        <div className={estilos.cartaoTarefa} data-vazio={c.agora ? undefined : true}>
          <strong>Agora</strong>
          {c.agora ? (
            <ul className={estilos.cartaoAgora}>
              {c.agora.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          ) : (
            'Nada em execução agora'
          )}
        </div>
        {c.ultimo ? (
          <p className={estilos.cartaoUltimo}>
            <strong>Por último{c.ultimo.quando ? ` · ${haQuanto(c.ultimo.quando)}` : ''}</strong>
            {c.ultimo.texto}
          </p>
        ) : null}
        {c.porque ? <p className={estilos.cartaoPorque}>{c.porque}</p> : null}
        {c.linhas.map(([r, v]) => (
          <div key={r} className={estilos.cartaoLinha}>
            <span className={estilos.cartaoRotulo}>{r}</span>
            <span className={estilos.cartaoValor}>{v}</span>
          </div>
        ))}
      </div>
      {c.dica ? (
        <footer className={estilos.cartaoRodape}>
          <span>{c.dica}</span>
        </footer>
      ) : null}
    </div>
  );
}
