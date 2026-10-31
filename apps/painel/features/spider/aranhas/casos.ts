// A tripulação do Spider: uma aranha por caso aberto em `painel.spider_casos` (os achados do ciclo da painel-api e da
// aplicação da VPS: auditor, conserto, caça, capacidade, sondas, ronda). Fonte única do mapa da /spider e da galáxia:
//  - QUEM sai: o programa do Spider que achou o caso (pelo nome do check, de onde ele é escrito no código);
//  - O QUE faz lá: soldar (conserto em curso: conversa de IA ou branch do Claude Code da VPS), capturar (alerta: erro
//    preso na teia), inspecionar (aviso) ou tecer (info: registro, ritual, memória);
//  - ONDE: o alvo do caso (agente, projeto e seção, serviço da sede, a própria sede ou o Vega);
//  - QUANDO volta: quando o caso fecha (`estado = resolvido`). Nada sorteado.
import type { CasoDoSpider, GravidadeDoCaso } from '../api';
import { casoAberto } from './quem';

/** Os programas do Spider, na ordem das vagas da estação (a casa das aranhas). */
export const MODULOS = [
  { id: 'ronda', nome: 'Ronda', faz: 'lê o dossiê de logs a cada 5 min e pede log a quem trabalha sem escrever' },
  { id: 'sondas', nome: 'Sondas', faz: 'mede serviços e a máquina a cada 60 s' },
  { id: 'auditor', nome: 'Auditor', faz: 'audita prompts, custo e cache sem IA' },
  { id: 'caca', nome: 'Caça', faz: 'roda testes e linters da frota e caça bugs' },
  { id: 'capacidade', nome: 'Capacidade', faz: 'vê quem pode trabalhar em paralelo e sugere delegar' },
  { id: 'conserto', nome: 'Conserto', faz: 'abre o Claude Code da VPS numa branch spider/<achado> e confere o conserto' },
  { id: 'ciclo', nome: 'Ciclo', faz: 'varredura de saúde da painel-api a cada 15 min e consertos por código' },
] as const;
export type ModuloDoSpider = (typeof MODULOS)[number]['id'];

/** Os checks de cada programa, como estão escritos em services/spider/src e nas migrations do Spider. */
const CHECKS: Record<Exclude<ModuloDoSpider, 'ciclo'>, RegExp> = {
  sondas: /^(checagem_quebrou|maquina_|servico_)/,
  auditor: /^(cache_baixo|custo_|base_defasada|prompt_)/,
  conserto: /^spider_proposta_de_conserto/,
  capacidade: /^capacidade_/,
  caca: /^(bug_|caca_|teste_|testes_|lint)/,
  ronda: /^(comandos_falhando|erro_repetido|execucoes_|fluxo_sequencial|latencia_alta|limite_de_conta|log_ausente|pedido_repetido|regra_sem_origem|spider_sem_logs)/,
};

export function moduloDoCheck(check: string): ModuloDoSpider {
  for (const [m, re] of Object.entries(CHECKS)) if (re.test(check)) return m as ModuloDoSpider;
  return 'ciclo';
}

export type AcaoDaAranha = 'inspecionar' | 'soldar' | 'tecer' | 'capturar';

export function acaoDoCaso(c: Pick<CasoDoSpider, 'check' | 'estado' | 'gravidade'>): AcaoDaAranha {
  if (c.estado === 'em_ia' || c.check.startsWith('spider_proposta_de_conserto')) return 'soldar';
  if (c.gravidade === 'alerta') return 'capturar';
  if (c.gravidade === 'aviso') return 'inspecionar';
  return 'tecer';
}

export const VERBO_DA_ACAO: Record<AcaoDaAranha, string> = { inspecionar: 'inspecionando', soldar: 'soldando', tecer: 'tecendo', capturar: 'capturando o erro' };

export type AlvoDoCaso =
  | { tipo: 'agente'; slug: string }
  | { tipo: 'projeto'; slug: string; secao: string | null }
  | { tipo: 'servico'; id: string }
  | { tipo: 'sede' }
  | { tipo: 'vega' };

/** O que a tela conhece (para ligar o texto do alvo a um corpo que existe). */
export interface Conhecidos {
  agentes: ReadonlySet<string>;
  projetos: ReadonlySet<string>;
  servicos: ReadonlySet<string>;
}

/** Checks que falam da máquina, dos serviços ou dos worktrees da Sintetica: moram na sede. */
const DA_SEDE = /^(maquina_|servico_|checagem_quebrou|ritual_|spider_sem_logs)/;
/** Nome de máquina (a VPS da Hostinger é `srv<número>`; VMs e a própria VPS). */
const MAQUINA = /^(srv\d+|vps|vm)([-.\w]*)$/i;

/**
 * O corpo do alvo do caso. O texto vem em vários formatos (`<slug>`, `<slug>:<algo>`, `<host>:<worktree>`, `<projeto>/<seção>`,
 * nome de tabela ou arquivo de prompt). Ordem: agente, projeto (com seção), serviço da sede, sede (máquina, worktree,
 * serviço da VPS) e, por último, o Vega (tabelas, prompts, BASE e cache são dele).
 */
export function alvoDoCaso(c: Pick<CasoDoSpider, 'alvo' | 'check'>, k: Conhecidos): AlvoDoCaso {
  const bruto = (c.alvo ?? '').trim();
  const pedacos = bruto.split(/[:|#\s]/).filter(Boolean);
  // o alvo às vezes vem pelo nome de exibição ("Grok Machine"): vira slug para bater com o agente
  const comoSlug = bruto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  for (const p of [bruto, comoSlug, ...pedacos]) if (k.agentes.has(p)) return { tipo: 'agente', slug: p };
  for (const p of [bruto, ...pedacos]) {
    const [proj, secao] = p.split('/');
    if (proj && k.projetos.has(proj)) return { tipo: 'projeto', slug: proj, secao: secao ?? null };
  }
  const baixo = bruto.toLowerCase();
  for (const s of k.servicos) if (baixo === s || baixo.startsWith(`${s}:`) || baixo.startsWith(`${s}-`) || baixo.includes(`/${s}`)) return { tipo: 'servico', id: s };
  if (DA_SEDE.test(c.check) || MAQUINA.test(bruto) || (bruto.includes(':') && !bruto.startsWith('services/'))) return { tipo: 'sede' };
  return { tipo: 'vega' };
}

export const chaveDoAlvo = (a: AlvoDoCaso): string =>
  a.tipo === 'agente' ? `agente:${a.slug}` : a.tipo === 'projeto' ? `projeto:${a.slug}${a.secao ? `/${a.secao}` : ''}` : a.tipo === 'servico' ? `servico:${a.id}` : a.tipo;

export interface AranhaDoCaso {
  /** `caso:<chave>` (a mesma aranha enquanto o caso for o mesmo) */
  id: string;
  chave: string;
  check: string;
  modulo: ModuloDoSpider;
  acao: AcaoDaAranha;
  alvo: AlvoDoCaso;
  gravidade: GravidadeDoCaso;
  repeticoes: number;
  /** a última varredura que viu o caso: quando muda, o rádio pulsa no fio */
  ultimaVez: string | null;
  detalhe: string;
  /** por que ela está lá (dado real que a pôs no lugar) */
  porque: string;
}

/** Até quantas aranhas de caso saem ao mesmo tempo (as mais graves; as outras ficam contadas na estação). Medida de desenho. */
export const MAX_FORA = 32;
const PESO_DA_GRAVIDADE: Record<GravidadeDoCaso, number> = { alerta: 0, aviso: 1, info: 2 };

export interface Tripulacao {
  fora: AranhaDoCaso[];
  /** programas sem caso fora: ficam na estação tecendo */
  ociosos: ModuloDoSpider[];
  /** casos abertos no total (inclusive os que não couberam fora) */
  abertos: number;
}

export function tripulacao(casos: CasoDoSpider[] | null, k: Conhecidos, max = MAX_FORA): Tripulacao {
  const abertos = (casos ?? []).filter(casoAberto);
  const ordem = [...abertos].sort(
    (a, b) =>
      Number(b.estado === 'em_ia') - Number(a.estado === 'em_ia') ||
      PESO_DA_GRAVIDADE[a.gravidade] - PESO_DA_GRAVIDADE[b.gravidade] ||
      b.repeticoes - a.repeticoes ||
      a.chave.localeCompare(b.chave),
  );
  const fora = ordem.slice(0, max).map((c): AranhaDoCaso => {
    const modulo = moduloDoCheck(c.check);
    const acao = acaoDoCaso(c);
    const alvo = alvoDoCaso(c, k);
    const nome = MODULOS.find((m) => m.id === modulo)!.nome;
    return {
      id: `caso:${c.chave}`,
      chave: c.chave,
      check: c.check,
      modulo,
      acao,
      alvo,
      gravidade: c.gravidade,
      repeticoes: c.repeticoes,
      ultimaVez: c.ultimaVez,
      detalhe: c.detalhe,
      porque: `${nome} abriu o caso "${c.check}" (${c.gravidade}, visto ${c.repeticoes}×)${c.estado === 'em_ia' ? ' e o conserto está em curso' : ''}; ela fica lá até o caso fechar.`,
    };
  });
  const comCaso = new Set(fora.map((a) => a.modulo));
  return { fora, ociosos: MODULOS.map((m) => m.id).filter((m) => !comCaso.has(m)), abertos: abertos.length };
}

/** As aranhas cujo caso foi visto de novo por uma varredura (o `ultimaVez` andou): o rádio pulsa no fio delas. */
export function casosRenovados(antes: readonly AranhaDoCaso[], depois: readonly AranhaDoCaso[]): string[] {
  const visto = new Map(antes.map((a) => [a.id, a.ultimaVez]));
  return depois.filter((a) => visto.has(a.id) && visto.get(a.id) !== a.ultimaVez).map((a) => a.id);
}
