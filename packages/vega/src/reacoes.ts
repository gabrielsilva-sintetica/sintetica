// Evento ao vivo (contrato 02) → reação do Vega (contrato 10). Função pura; a tabela vai para a página e o MD.

import {
  FERRAMENTAS,
  TIPOS_DE_EVENTO,
  type Efeito,
  type EstadoDeProgresso,
  type EventoVivo,
  type Ferramenta,
  type Momento,
  type TipoDeEvento,
  type VegaEstado,
} from './tipos';

export interface Reacao {
  estado: VegaEstado | null; // null = o símbolo não muda
  efeito: Efeito | null;
  momento: Momento | null; // momento com frase de brincadeira (sujeita ao orçamento)
  ferramenta: Ferramenta | null;
  recuperavel: boolean;
  conta: 'conclusao' | 'erro' | null; // efeito na sequência
}

const NENHUMA: Reacao = { estado: null, efeito: null, momento: null, ferramenta: null, recuperavel: false, conta: null };

function ferramentaDe(evento: EventoVivo, padrao: Ferramenta | null = null): Ferramenta | null {
  const tool = evento.data?.tool;
  return typeof tool === 'string' && (FERRAMENTAS as readonly string[]).includes(tool) ? (tool as Ferramenta) : padrao;
}

function erroRecuperavel(evento: EventoVivo): Reacao {
  return { ...NENHUMA, estado: 'erro', efeito: 'garra_caiu', momento: 'erro_recuperavel', recuperavel: true, ferramenta: ferramentaDe(evento), conta: 'erro' };
}

function porProgresso(evento: EventoVivo, estado: EstadoDeProgresso | undefined): Reacao {
  switch (estado) {
    case 'working':
      return { ...NENHUMA, estado: 'pensando', ferramenta: ferramentaDe(evento) };
    case 'waiting':
    case 'blocked':
      return { ...NENHUMA, estado: 'esperando_voce', ferramenta: ferramentaDe(evento) };
    case 'idle':
      return { ...NENHUMA, estado: 'repouso' };
    case 'limit_reached':
    case 'error':
      return erroRecuperavel(evento);
    default:
      return NENHUMA;
  }
}

export function reacaoDoEvento(evento: EventoVivo): Reacao {
  // Incidente crítico: erro, máscara automática e nenhuma brincadeira.
  if (evento.severity === 'critical') {
    return { ...NENHUMA, estado: 'erro', efeito: 'mascara', ferramenta: ferramentaDe(evento), conta: 'erro' };
  }
  const grave = evento.severity === 'error';
  switch (evento.type) {
    case 'run_started':
      return { ...NENHUMA, estado: 'pensando', ferramenta: ferramentaDe(evento) };
    case 'progress':
      return porProgresso(evento, evento.data?.state);
    case 'run_ended':
      return grave
        ? erroRecuperavel(evento)
        : { ...NENHUMA, estado: 'concluido', efeito: 'golpe', momento: 'concluido', ferramenta: ferramentaDe(evento), conta: 'conclusao' };
    case 'error':
    case 'packet_failed':
    case 'account_limit_reached':
      return erroRecuperavel(evento);
    case 'blocked':
      return { ...NENHUMA, estado: 'esperando_voce', ferramenta: ferramentaDe(evento) };
    case 'account_switched':
      return { ...NENHUMA, estado: 'pensando', efeito: 'garra_volta', momento: 'garra_volta', ferramenta: ferramentaDe(evento) };
    case 'commit_made':
      return { ...NENHUMA, estado: 'concluido', ferramenta: ferramentaDe(evento) };
    case 'audit_finding':
      return grave || evento.severity === 'warning' ? { ...NENHUMA, estado: 'esperando_voce' } : NENHUMA;
    case 'packet_claimed':
      return { ...NENHUMA, estado: 'roteando', ferramenta: ferramentaDe(evento) };
    case 'packet_completed':
      return { ...NENHUMA, estado: 'concluido', efeito: 'golpe', momento: 'concluido', ferramenta: ferramentaDe(evento), conta: 'conclusao' };
    case 'cursor_run':
      return { ...NENHUMA, estado: 'roteando', ferramenta: ferramentaDe(evento, 'cursor_cloud') };
    case 'colab_job':
      return { ...NENHUMA, estado: 'roteando', ferramenta: ferramentaDe(evento, 'colab') };
    case 'continuity_saved':
    case 'command_ack':
    case 'note':
      return NENHUMA;
    default:
      return NENHUMA;
  }
}

// O `use-live-stream` do app entrega um embrulho do SSE. Se o evento cru do contrato 02 vier em `data`, usa;
// senão, aproxima pela cor do embrulho. (Costura anotada em docs/integracoes/painel-vega.md.)
export function eventoDoStream(embrulho: { type?: string; status?: string; summary?: string; data?: unknown }): EventoVivo | null {
  const dado = embrulho.data;
  if (dado && typeof dado === 'object' && 'type' in dado) {
    const tipo = (dado as { type: unknown }).type;
    if (typeof tipo === 'string' && (TIPOS_DE_EVENTO as readonly string[]).includes(tipo)) return dado as EventoVivo;
  }
  if (embrulho.status === 'danger') return { type: 'error', summary: embrulho.summary };
  return null;
}

const DESCRICAO_DO_ESTADO: Record<VegaEstado, string> = {
  nascendo: 'nascendo',
  repouso: 'repouso',
  pensando: 'pensando',
  roteando: 'roteando',
  esperando_voce: 'esperando você',
  ouvindo: 'ouvindo',
  erro: 'erro',
  concluido: 'concluído',
  mascarado: 'máscara',
};

const DESCRICAO_DO_EFEITO: Record<Efeito, string> = {
  golpe: 'golpe da garra',
  garra_caiu: 'a garra cai ("Pegar a garra" tenta de novo)',
  garra_volta: 'pega a garra de volta',
  mascara: 'máscara automática, sem brincadeira',
};

export function descreverReacao(reacao: Reacao): string {
  const partes: string[] = [];
  partes.push(reacao.estado ? DESCRICAO_DO_ESTADO[reacao.estado] : 'nenhuma (só aparece no fluxo de eventos)');
  if (reacao.efeito) partes.push(DESCRICAO_DO_EFEITO[reacao.efeito]);
  if (reacao.ferramenta) partes.push(`ramo até ${reacao.ferramenta}`);
  return partes.join(' · ');
}

export interface LinhaDaTabela {
  evento: string;
  reacao: string;
}

// Uma linha por tipo do contrato 02 (progress aberto nos 6 estados) e a regra do critical.
export function tabelaDeReacoes(): LinhaDaTabela[] {
  const linhas: LinhaDaTabela[] = [];
  for (const tipo of TIPOS_DE_EVENTO) {
    if (tipo === 'progress') {
      for (const estado of ['working', 'waiting', 'blocked', 'idle', 'limit_reached', 'error'] as const) {
        linhas.push({ evento: `progress · ${estado}`, reacao: descreverReacao(reacaoDoEvento({ type: 'progress', data: { state: estado } })) });
      }
      continue;
    }
    const exemplo: EventoVivo = { type: tipo as TipoDeEvento };
    if (tipo === 'audit_finding') exemplo.severity = 'warning';
    linhas.push({ evento: tipo === 'audit_finding' ? 'audit_finding (warning ou error)' : tipo, reacao: descreverReacao(reacaoDoEvento(exemplo)) });
  }
  linhas.push({ evento: 'qualquer tipo com severity critical', reacao: descreverReacao(reacaoDoEvento({ type: 'note', severity: 'critical' })) });
  return linhas;
}
