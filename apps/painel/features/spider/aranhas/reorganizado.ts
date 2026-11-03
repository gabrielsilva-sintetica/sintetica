// O que foi reorganizado (03/11/2026) ligado às visualizações, só com dado real e com o "porquê" de cada estado:
//  - agentes GERENCIADOS da Claude Platform (VEGA, Edwin, Spider, Distilla: `painel.agents`, kind `panel_agent`, host
//    "Claude Platform") e o ATLAS (servidor MCP no Fly `sintetica-atlas`): o estado vem do status do agente e da checagem
//    da conexão (`claude-platform`, `atlas`, tela /conexoes);
//  - os dois grupos de contas do Grok (principal grok-1 e secundário grok-2): `painel.contas_ativas` diz quem está ativo e
//    por quê; o agente com a conta inativa aparece "sem créditos" (ou "em reserva") com o motivo gravado na troca;
//  - o registro de tarefas (`painel.registro_tarefas`) e o custo por conta (`painel.llm_usage.conta`, 7 dias).
// Tudo chega por `GET spider/reorganizado` (leitura direta das tabelas). Nada é inventado: sem linha no banco, o corpo não
// ganha selo.
import { ehLinha, numero, texto, textoOu, type Linha } from '../../../lib/valores';
import { logsDoAgente, conexaoDoAgenteReal, conexaoDaConexaoReal, type BaseDasLigacoes, type ConexaoReal, type LogReal } from './ligacoes';

export interface ContaAtiva {
  camada: string;
  provider: string;
  contaAtiva: string;
  grupoAtivo: string | null;
  motivo: string | null;
  trocadaEm: string | null;
  trocadaPor: string | null;
}

export interface TarefaRegistrada {
  id: string;
  projeto: string;
  titulo: string;
  estado: string;
  camada: string | null;
  agenteSlug: string | null;
  maquina: string | null;
  conta: string | null;
  grupo: string | null;
  ultimoPonto: string | null;
  atualizadaEm: string | null;
}

export interface CustoDaConta {
  conta: string;
  chamadas: number;
  custoUsd: number;
  ultima: string | null;
}

export interface Reorganizado {
  contas: ContaAtiva[];
  tarefas: TarefaRegistrada[];
  custos: CustoDaConta[];
}

const lista = (d: unknown): Linha[] => (Array.isArray(d) ? d.filter(ehLinha) : []);

export function mapearReorganizado(d: unknown): Reorganizado {
  const o = ehLinha(d) ? d : {};
  return {
    contas: lista(o.contas).map((c) => ({
      camada: textoOu(c.camada, ''),
      provider: textoOu(c.provider, ''),
      contaAtiva: textoOu(c.conta_ativa, ''),
      grupoAtivo: texto(c.grupo_ativo),
      motivo: texto(c.motivo),
      trocadaEm: texto(c.trocada_em),
      trocadaPor: texto(c.trocada_por),
    })),
    tarefas: lista(o.tarefas).map((t) => ({
      id: textoOu(t.id, ''),
      projeto: textoOu(t.projeto, ''),
      titulo: textoOu(t.titulo, ''),
      estado: textoOu(t.estado, ''),
      camada: texto(t.camada),
      agenteSlug: texto(t.agente_slug),
      maquina: texto(t.maquina),
      conta: texto(t.conta_label),
      grupo: texto(t.grupo),
      ultimoPonto: texto(t.ultimo_ponto),
      atualizadaEm: texto(t.atualizado_em),
    })),
    custos: lista(o.custos).map((u) => ({ conta: textoOu(u.conta, 'sem conta'), chamadas: numero(u.chamadas) ?? 0, custoUsd: numero(u.custo_usd) ?? 0, ultima: texto(u.ultima) })),
  };
}

export type EstadoVivo = 'online' | 'ocupado' | 'dormindo' | 'sem-creditos' | 'em-reserva' | 'degradado' | 'fora' | 'offline';

/** Estado vivo de um agente reorganizado: o rótulo curto, o porquê (dado real), o último log e a conexão clicável. */
export interface SeloVivo {
  estado: EstadoVivo;
  rotulo: string;
  porque: string;
  ultimo: LogReal | null;
  conexao: ConexaoReal | null;
  /** linhas extras do cartão (conta, grupo, host) */
  linhas: Array<[string, string]>;
}

/** O mínimo de um agente (da frota ou da teia) para o selo. */
export interface AgenteDoSelo {
  slug: string;
  nome: string;
  tipo: string;
  status: string;
  onde: string | null;
  conta: string | null;
}

export const ehGerenciado = (a: Pick<AgenteDoSelo, 'tipo' | 'onde'>) => a.tipo === 'panel_agent' && a.onde === 'Claude Platform';

const dataCurta = (iso: string | null) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }) : null);

/** "renova 2026-11-05T03:00:00+00:00" no motivo gravado na troca → a hora em que a conta volta. */
export function renovaEm(motivo: string | null): string | null {
  const m = motivo?.match(/renova\s+(\S+?)\)?$/i) ?? motivo?.match(/renova\s+(\d{4}-\d{2}-\d{2}T[\d:.+Z-]+)/i);
  return m?.[1] && Number.isFinite(Date.parse(m[1])) ? m[1] : null;
}

/** A conta ativa dos diretores do Grok (camada diretor, provider grok). */
export const contaDosDiretores = (r: Reorganizado | null): ContaAtiva | null => r?.contas.find((c) => c.camada === 'diretor' && c.provider === 'grok') ?? null;

/**
 * O selo vivo de um agente reorganizado; `null` quando o dado não diz nada sobre ele (então a tela não põe selo).
 *  - gerenciado (Claude Platform): dormindo (idle: sem sessão aberta), ocupado, ou degradado/fora se a conexão `claude-platform` não está ok;
 *  - Atlas: online/degradado/fora pela checagem da conexão `atlas`;
 *  - Grok (com conta): a conta ativa dos diretores manda; a outra aparece sem créditos (motivo de limite) ou em reserva.
 */
export function seloVivoDoAgente(a: AgenteDoSelo, base: BaseDasLigacoes): SeloVivo | null {
  const reorg = base.reorganizado;
  const logs = logsDoAgente(a.slug, base);
  const ultimo = logs[0] ?? null;
  const agente = base.agentes.get(a.slug);
  const viaAgente = agente ? conexaoDoAgenteReal(agente, `${a.nome} é o agente dono deste log`) : null;

  if (a.slug === 'atlas') {
    const c = base.conexoes.get('atlas');
    // sem a checagem da conexão à mão (a tela não a busca), vale o status do agente no banco
    if (!c) {
      if (a.status === 'offline') return { estado: 'offline', rotulo: 'offline', porque: 'Servidor MCP do Atlas no Fly: status offline no banco.', ultimo, conexao: viaAgente, linhas: [['Roda em', a.onde ?? 'Fly sintetica-atlas']] };
      return { estado: 'online', rotulo: a.status === 'busy' ? 'trabalhando' : 'online', porque: `Servidor MCP do Atlas no Fly: status ${a.status} no banco (sem checagem da conexão nesta tela).`, ultimo, conexao: viaAgente, linhas: [['Roda em', a.onde ?? 'Fly sintetica-atlas']] };
    }
    const estado: EstadoVivo = c.estado === 'ok' ? 'online' : c.estado === 'degraded' ? 'degradado' : c.estado === 'down' ? 'fora' : 'offline';
    return {
      estado,
      rotulo: estado === 'online' ? 'online' : estado === 'degradado' ? 'degradado' : estado === 'fora' ? 'fora do ar' : 'sem checagem',
      porque: `Servidor MCP do Atlas no Fly (sintetica-atlas): a checagem da conexão atlas está ${c.estado}${c.mensagem ? ` (${c.mensagem})` : ''}.`,
      ultimo,
      conexao: conexaoDaConexaoReal(c, 'o Atlas é o servidor MCP por onde os agentes gerenciados leem e escrevem no painel'),
      linhas: [['Roda em', a.onde ?? 'Fly sintetica-atlas'], ...(a.conta ? ([['Conta', a.conta]] as Array<[string, string]>) : [])],
    };
  }

  if (ehGerenciado(a)) {
    const c = base.conexoes.get('claude-platform');
    const ruim = c && (c.estado === 'degraded' || c.estado === 'down');
    const estado: EstadoVivo = ruim ? (c.estado === 'down' ? 'fora' : 'degradado') : a.status === 'busy' ? 'ocupado' : a.status === 'idle' ? 'dormindo' : a.status === 'offline' ? 'offline' : 'online';
    const rotulos: Record<string, string> = { fora: 'fora do ar', degradado: 'degradado', ocupado: 'trabalhando', dormindo: 'dormindo', offline: 'offline', online: 'online' };
    return {
      estado,
      rotulo: rotulos[estado]!,
      porque:
        ruim && c
          ? `Agente gerenciado da Claude Platform: a conexão claude-platform está ${c.estado}${c.mensagem ? ` (${c.mensagem})` : ''}.`
          : estado === 'dormindo'
            ? 'Agente gerenciado da Claude Platform sem sessão aberta agora (status idle no banco); acorda quando uma sessão é aberta.'
            : `Agente gerenciado da Claude Platform, status ${a.status} no banco.`,
      ultimo,
      conexao: c ? conexaoDaConexaoReal(c, 'agentes gerenciados rodam na Claude Platform, com a conta da API do Vega') : viaAgente,
      linhas: [['Roda em', 'Claude Platform'], ...(a.conta ? ([['Conta', a.conta]] as Array<[string, string]>) : [])],
    };
  }

  const dir = contaDosDiretores(reorg);
  if (dir && a.conta && /^grok-\d+$/.test(a.conta)) {
    if (a.conta === dir.contaAtiva) {
      const ocupado = a.status === 'busy';
      return {
        estado: ocupado ? 'ocupado' : a.status === 'offline' ? 'offline' : 'online',
        rotulo: `conta ativa${dir.grupoAtivo ? ` (grupo ${dir.grupoAtivo})` : ''}`,
        porque: `${dir.contaAtiva} é a conta ativa dos diretores desde ${dataCurta(dir.trocadaEm) ?? 'a última troca'}${dir.motivo ? `: ${dir.motivo}` : ''}.`,
        ultimo,
        conexao: viaAgente,
        linhas: [['Conta', `${a.conta} · ativa`]],
      };
    }
    const semCredito = /limit_reached|sem cr[eé]dito|limite/i.test(dir.motivo ?? '');
    const volta = dataCurta(renovaEm(dir.motivo));
    return {
      estado: semCredito ? 'sem-creditos' : 'em-reserva',
      rotulo: semCredito ? `sem créditos${volta ? ` até ${volta}` : ''}` : 'em reserva',
      porque: `${a.conta} não é a conta ativa dos diretores (a ativa é ${dir.contaAtiva}${dir.grupoAtivo ? `, grupo ${dir.grupoAtivo}` : ''})${dir.motivo ? `: ${dir.motivo}` : ''}; troca feita por ${dir.trocadaPor ?? '—'} em ${dataCurta(dir.trocadaEm) ?? '—'}.`,
      ultimo,
      conexao: viaAgente,
      linhas: [['Conta', `${a.conta} · ${semCredito ? 'sem créditos' : 'reserva'}`]],
    };
  }
  return null;
}

/** As linhas do cartão do Vega (sol): plataforma gerenciada, Atlas, contas do Grok, custo por conta e registro de tarefas. */
export function linhasDaReorganizacao(agentes: readonly AgenteDoSelo[], base: BaseDasLigacoes): { linhas: Array<[string, string]>; porque: string | null } {
  const linhas: Array<[string, string]> = [];
  const ger = agentes.filter(ehGerenciado);
  const selos = ger.map((a) => ({ a, s: seloVivoDoAgente(a, base) })).filter((x) => x.s);
  if (selos.length) linhas.push(['Claude Platform', selos.map(({ a, s }) => `${a.nome.replace(/ gerenciad[oa]$/i, '')} ${s!.rotulo}`).join(' · ')]);
  const atlas = agentes.find((a) => a.slug === 'atlas');
  const sa = atlas ? seloVivoDoAgente(atlas, base) : null;
  if (sa) linhas.push(['Atlas', sa.rotulo]);
  const dir = contaDosDiretores(base.reorganizado);
  if (dir) {
    const volta = dataCurta(renovaEm(dir.motivo));
    linhas.push(['Contas do Grok', `${dir.contaAtiva} ativa${dir.grupoAtivo ? ` (grupo ${dir.grupoAtivo})` : ''}${/limit_reached|limite/i.test(dir.motivo ?? '') ? ` · a outra sem créditos${volta ? ` até ${volta}` : ''}` : ''}`]);
  }
  const custos = base.reorganizado?.custos ?? [];
  if (custos.length) linhas.push(['Custo 7 dias', custos.map((c) => `${c.conta} US$ ${c.custoUsd.toFixed(2)}`).join(' · ')]);
  if (base.reorganizado) {
    const n = base.reorganizado.tarefas.length;
    linhas.push(['Registro de tarefas', n ? `${n} aberta${n > 1 ? 's' : ''}` : 'nenhuma aberta agora']);
  }
  return { linhas, porque: linhas.length ? 'O Vega usa a Claude Platform e o Atlas; as contas e o custo vêm das tabelas contas_ativas, registro_tarefas e llm_usage.' : null };
}
