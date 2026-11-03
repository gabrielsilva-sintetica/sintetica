// Quem vira aranha e para onde o Spider (a aranha mestre) vai: a mesma regra para o mapa da /spider e para a galáxia.
//  - aranha de agente: atividade REAL nos logs (eventos, execuções, mensagens, pedidos do Spider), tarefa em execução ou
//    agente ocupado; o tamanho cresce com a atividade, o vermelho vem do nó preso ou com erro;
//  - o Spider vai 1) ao alvo dos casos abertos, 2) aos nós presos, 3) a quem mais erra nos logs.
// Só dado: nenhuma geometria aqui (cada tela põe a aranha no próprio mundo).
import type { CasoDoSpider, LogsDoSpider } from '../api';
import type { Ligacao, SemLigacao } from './ligacoes';

export type SaudeDaAranha = 'ok' | 'aviso' | 'preso';

/** O mínimo de um nó da teia para decidir se vira aranha. */
export interface NoCandidato {
  id: string;
  slug: string;
  saude: string;
  status: string;
}

/** Até quantas aranhas de agente andam ao mesmo tempo (as mais ativas). */
export const MAX_ARANHAS = 40;

/** Atividade nos logs de um agente: eventos + 2×execuções + mensagens + pedidos do Spider. */
export function atividadeDe(slug: string, logs: LogsDoSpider | null): number {
  const a = logs?.agentes.find((x) => x.slug === slug);
  if (!a) return 0;
  return a.eventos.info + a.eventos.aviso + a.eventos.erro + a.eventos.critico + 2 * a.execucoes.total + a.mensagens + a.pedidosDoSpider;
}

/** O tamanho da aranha pela atividade (0,85 a 1,75). */
export const escalaDaAtividade = (atividade: number) => 0.85 + Math.min(0.9, Math.log10(1 + atividade) * 0.42);

/**
 * Os agentes que viram aranha, o mais ativo primeiro. `emExecucao(slug)` diz se ele tem tarefa rodando (o mapa sabe pelas
 * tarefas; quem não sabe passa `() => false`).
 * `opcoes.ligar(slug)` (ligacoes.ts) decide se há LOG e CONEXÃO reais: sem os dois, o agente não vira aranha e entra em
 * `opcoes.descartadas` com o motivo. Sem `ligar`, só a atividade decide (testes de geometria). `opcoes.extra(slug)` soma
 * atividade que não vem do dossiê (o Spider gerenciado e o Atlas trabalham por `spider_execucoes`).
 */
export interface OpcoesDosCandidatos {
  ligar?: (slug: string) => { ligacao: Ligacao } | { motivo: string };
  descartadas?: SemLigacao[];
  extra?: (slug: string) => number;
}

export function candidatosAAranha<N extends NoCandidato>(
  nos: Iterable<N>,
  sol: string | null,
  logs: LogsDoSpider | null,
  emExecucao: (slug: string) => boolean,
  opcoes: OpcoesDosCandidatos = {},
): { no: N; atividade: number; saude: SaudeDaAranha; ligacao?: Ligacao }[] {
  const saida: { no: N; atividade: number; saude: SaudeDaAranha; ligacao?: Ligacao }[] = [];
  for (const no of nos) {
    if (no.id === sol) continue;
    const ag = logs?.agentes.find((x) => x.slug === no.slug);
    const atividade = atividadeDe(no.slug, logs) + (emExecucao(no.slug) ? 6 : 0) + (no.status === 'busy' ? 4 : 0) + (opcoes.extra?.(no.slug) ?? 0);
    if (atividade <= 0) continue;
    const erro = (ag?.eventos.erro ?? 0) + (ag?.eventos.critico ?? 0) + (ag?.execucoes.erro ?? 0);
    const saude: SaudeDaAranha = no.saude === 'preso' ? 'preso' : erro > 0 ? 'aviso' : 'ok';
    const { ligar, descartadas } = opcoes;
    if (!ligar) {
      saida.push({ no, atividade, saude });
      continue;
    }
    const r = ligar(no.slug);
    if ('ligacao' in r) saida.push({ no, atividade, saude, ligacao: r.ligacao });
    else descartadas?.push({ id: no.id, motivo: r.motivo });
  }
  return saida.sort((a, b) => b.atividade - a.atividade).slice(0, MAX_ARANHAS);
}

export const casoAberto = (c: Pick<CasoDoSpider, 'estado'>) => c.estado !== 'resolvido';

export type MotivoDaRonda = 'caso aberto' | 'nó preso' | 'erros nos logs';

/** A fila do Spider (slugs de agentes existentes): casos abertos, depois nós presos, depois quem mais erra. */
export function filaDoMestre(casos: CasoDoSpider[] | null, nos: Iterable<NoCandidato>, logs: LogsDoSpider | null): { slug: string; motivo: MotivoDaRonda }[] {
  const lista = [...nos];
  const existe = new Set(lista.map((n) => n.slug));
  const slugs = (casos ?? []).filter(casoAberto).map((c) => (c.alvo ?? '').split(':')[0]!).filter(Boolean);
  const presos = lista.filter((n) => n.saude === 'preso').map((n) => n.slug);
  const erram = (logs?.agentes ?? [])
    .filter((x) => x.eventos.erro + x.execucoes.erro > 0)
    .sort((x, y) => y.eventos.erro + y.execucoes.erro - (x.eventos.erro + x.execucoes.erro))
    .map((x) => x.slug);
  return [...slugs, ...presos, ...erram]
    .filter((s) => existe.has(s))
    .map((slug) => ({ slug, motivo: slugs.includes(slug) ? 'caso aberto' : presos.includes(slug) ? 'nó preso' : 'erros nos logs' }));
}
