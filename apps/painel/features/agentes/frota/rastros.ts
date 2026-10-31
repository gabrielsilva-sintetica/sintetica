// Quem trabalhou e quem trabalha em cada seção (galáxia viva, agentes visíveis, 31/10). Gabriel: "ainda não vejo os
// workers, o que tá sendo mudado, as naves da Distilla que estiveram ali logo antes porque fiz mudanças de frontend hoje
// ... Precisa fazer sentido de verdade". Duas fontes reais, as duas no cartão da seção (GET fleet → sections):
// - `metadata.rastro.passagens`: os commits das últimas 48 h de todas as branches, ligados à seção pelas pastas
//   (scripts/galaxia/rastros_das_secoes.py, timer de 5 min na VPS). É onde aparecem os chats do Claude Code que mudam os
//   repositórios dos clientes direto no Git (o Admin do IOCUS, a Áurea), que não passam pela frota;
// - `recent_runs`: as execuções da frota marcadas na seção (migration 20261031250000; Distilla e Spider pela fila da VPS).
// Passagem com commit há menos de AGORA_MS vira nave agindo na seção; as outras, rastro ("esteve aqui há 2 h"), que
// apaga com a idade até RASTRO_MS. Critério e porquê em POSICOES.md, "Rastro na seção". Puro: mesma entrada, mesma saída.
import type { Camada } from '../../../lib/camadas';
import type { AcaoNaSecao, Gesto } from './acoes';

export interface Passagem {
  id: string;
  origem: 'commit' | 'execucao';
  projeto: string;
  secao: string;
  /** quem: "Distilla", "Claude Code", o nome do agente da frota ou a pessoa do commit */
  quem: string;
  /** o agente da frota (execução) ou o autor do commit */
  autor: string | null;
  especialista: string | null;
  camada: Camada;
  gesto: Gesto;
  branch: string | null;
  inicio: number;
  fim: number;
  /** execução ainda aberta (sem fim) */
  aberta: boolean;
  /** o resumo da execução ou o assunto do último commit */
  resumo: string;
  assuntos: string[];
  arquivos: string[];
  nArquivos: number;
  telas: string[];
  commits: number;
  sha: string | null;
}

/** Commit há menos disto = trabalhando agora (o rastro é refeito a cada 5 min; um chat commita a cada poucos minutos). */
export const AGORA_MS = 20 * 60_000;
/** Até quando o rastro aparece no planeta (apaga devagar com a idade). */
export const RASTRO_MS = 12 * 3600_000;

type Linha = Record<string, unknown>;
const ehLinha = (v: unknown): v is Linha => !!v && typeof v === 'object' && !Array.isArray(v);
const txt = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const quando = (v: unknown): number | null => {
  const t = typeof v === 'string' ? Date.parse(v) : NaN;
  return Number.isFinite(t) ? t : null;
};
const GESTOS: Gesto[] = ['repensar', 'reconstruir', 'pintar'];
const CAMADAS: Camada[] = ['sol', 'diretor', 'agente', 'gerente', 'worker', 'fabrica'];
const ESPECIALISTA_DO_SLUG = /^vps-([a-z-]+?)-[a-z0-9-]+$/;

/**
 * O gesto pelo resumo da execução. O executor da VPS abre o resumo com o verbo (Repensando, Reconstruindo, Pintando),
 * tirado do que mudou no worktree; os outros agentes descrevem o que fazem e o verbo é lido do mesmo jeito. Sem verbo:
 * começo de execução (started) é repensar; o resto, reconstruir.
 */
export function gestoDoResumo(resumo: string | null, estado: string): Gesto {
  const t = (resumo ?? '').toLowerCase();
  // o verbo do executor vence as palavras do título ("Reconstruindo: tokens de cor..." é reconstruir, não pintar)
  if (/^repensando/.test(t)) return 'repensar';
  if (/^pintando/.test(t)) return 'pintar';
  if (/^reconstruindo/.test(t)) return 'reconstruir';
  if (/\b(planej|analis|lend|estud|diagn|investig|revis)/.test(t)) return 'repensar';
  if (/\b(pint|cor(es)?\b|css|estilo|tema|visual|arte|peça|imagem|logo)/.test(t)) return 'pintar';
  return estado === 'started' ? 'repensar' : 'reconstruir';
}

/** As passagens de uma seção, da mais recente, a partir da linha crua do cartão (`metadata.rastro` e `recent_runs`). */
export function rastroDaSecao(s: unknown): Passagem[] {
  if (!ehLinha(s)) return [];
  const projeto = ehLinha(s.project) ? txt(s.project.slug) ?? '' : '';
  const secao = txt(s.slug) ?? '';
  const saida: Passagem[] = [];
  const rastro = ehLinha(s.metadata) && ehLinha(s.metadata.rastro) ? s.metadata.rastro : null;
  for (const p of Array.isArray(rastro?.passagens) ? rastro.passagens.filter(ehLinha) : []) {
    const fim = quando(p.fim);
    if (fim == null) continue;
    const assuntos = lista(p.assuntos);
    saida.push({
      id: `commit:${txt(p.id) ?? fim}`,
      origem: 'commit',
      projeto,
      secao,
      quem: txt(p.quem) ?? 'Claude Code',
      autor: txt(p.autor),
      especialista: txt(p.especialista),
      camada: CAMADAS.includes(p.camada as Camada) ? (p.camada as Camada) : 'worker',
      gesto: GESTOS.includes(p.gesto as Gesto) ? (p.gesto as Gesto) : 'reconstruir',
      branch: txt(p.branch),
      inicio: quando(p.inicio) ?? fim,
      fim,
      aberta: false,
      resumo: assuntos[0] ?? '',
      assuntos,
      arquivos: lista(p.arquivos),
      nArquivos: typeof p.n_arquivos === 'number' ? p.n_arquivos : lista(p.arquivos).length,
      telas: lista(p.telas),
      commits: typeof p.commits === 'number' ? p.commits : 1,
      sha: txt(p.sha),
    });
  }
  for (const r of Array.isArray(s.recent_runs) ? s.recent_runs.filter(ehLinha) : []) {
    const inicio = quando(r.started_at);
    const fim = quando(r.ended_at) ?? quando(r.last_event_at) ?? inicio;
    if (fim == null) continue;
    const agente = ehLinha(r.agent) ? r.agent : {};
    const slug = txt(agente.slug);
    const esp = slug ? ESPECIALISTA_DO_SLUG.exec(slug)?.[1] ?? null : null;
    const resumo = txt(r.summary) ?? '';
    const estado = txt(r.state) ?? 'finished';
    saida.push({
      id: `run:${txt(r.id) ?? fim}`,
      origem: 'execucao',
      projeto,
      secao,
      quem: esp ? esp.charAt(0).toUpperCase() + esp.slice(1) : txt(agente.name) ?? slug ?? 'agente',
      autor: slug,
      especialista: esp,
      camada: esp ? 'gerente' : 'worker',
      gesto: gestoDoResumo(resumo.replace(/^Concluído:\s*/i, ''), estado),
      branch: txt(r.branch),
      inicio: inicio ?? fim,
      fim,
      aberta: !quando(r.ended_at) && estado !== 'finished',
      resumo,
      assuntos: resumo ? [resumo] : [],
      arquivos: [],
      nArquivos: 0,
      telas: [],
      commits: 0,
      sha: null,
    });
  }
  return saida.sort((a, b) => b.fim - a.fim);
}

/** Todas as passagens das seções da frota (linhas cruas de GET fleet → sections). */
export function rastrosDaFrota(secoes: unknown): Passagem[] {
  return (Array.isArray(secoes) ? secoes : []).flatMap(rastroDaSecao);
}

/** Trabalhando agora pelo Git: commit há menos de AGORA_MS (execução aberta já vira ação pela frota, em acoes.ts). */
export const trabalhandoAgora = (p: Passagem, agora: number): boolean => p.origem === 'commit' && agora - p.fim < AGORA_MS;

/** Rastro visível: terminou há menos de RASTRO_MS e não está trabalhando agora. */
export const rastroVisivel = (p: Passagem, agora: number): boolean =>
  !p.aberta && !trabalhandoAgora(p, agora) && agora - p.fim < RASTRO_MS;

/**
 * As naves que o Git põe para trabalhar: uma por branch ativa na seção, com o gesto dos arquivos e a cara de quem faz
 * (Distilla nas telas, drone do Claude Code no resto). `antes` mantém a fase (indo → agindo) entre um passo e outro.
 */
export function acoesDoGit(
  passagens: Passagem[],
  agora: number,
  antes: ReadonlyMap<string, AcaoNaSecao>,
  duracaoDaIda: number,
): AcaoNaSecao[] {
  const saida: AcaoNaSecao[] = [];
  for (const p of passagens) {
    if (!trabalhandoAgora(p, agora)) continue;
    const slug = `git:${p.projeto}/${p.secao}/${p.branch ?? p.id}`;
    const anterior = antes.get(slug);
    const continua = anterior && anterior.fase !== 'partindo';
    const fase = continua ? (anterior.fase === 'indo' && agora - anterior.desde >= duracaoDaIda ? 'agindo' : anterior.fase) : 'indo';
    saida.push({
      slug,
      nome: `${p.quem}${p.branch ? ` (${p.branch})` : ''}`,
      projeto: p.projeto,
      secao: p.secao,
      camada: p.camada,
      industria: null,
      especialista: p.especialista,
      pai: null,
      gesto: p.gesto,
      fase,
      desde: continua && fase === anterior.fase ? anterior.desde : agora,
      run: p.id,
      passagem: p,
    });
  }
  return saida;
}

/** Quantos rastros cada seção mostra (os mais recentes): a obra não vira um cemitério de naves. */
export const RASTROS_POR_SECAO = 4;

/** Os rastros que a galáxia desenha: até RASTROS_POR_SECAO por seção, os mais recentes, na fase `rastro`. */
export function rastrosNaGalaxia(passagens: Passagem[], agora: number): AcaoNaSecao[] {
  const porSecao = new Map<string, number>();
  const saida: AcaoNaSecao[] = [];
  for (const p of [...passagens].sort((a, b) => b.fim - a.fim)) {
    if (!rastroVisivel(p, agora)) continue;
    const k = `${p.projeto}/${p.secao}`;
    const n = porSecao.get(k) ?? 0;
    if (n >= RASTROS_POR_SECAO) continue;
    porSecao.set(k, n + 1);
    saida.push({
      slug: `rastro:${p.projeto}/${p.secao}/${p.id}`,
      nome: p.quem,
      projeto: p.projeto,
      secao: p.secao,
      camada: p.camada,
      industria: null,
      especialista: p.especialista,
      pai: null,
      gesto: p.gesto,
      fase: 'rastro',
      desde: p.fim,
      run: p.id,
      passagem: p,
    });
  }
  return saida;
}

/** "agora", "há 12 min", "há 2 h", "há 1 dia". */
export function haQuanto(ms: number): string {
  const min = Math.floor(ms / 60_000);
  if (min < 2) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  return h < 24 ? `há ${h} h` : `há ${Math.round(h / 24)} dia${h >= 36 ? 's' : ''}`;
}

const VERBO_PASSADO: Record<Gesto, string> = { repensar: 'repensou', reconstruir: 'reconstruiu', pintar: 'pintou' };
const VERBO_AGORA: Record<Gesto, string> = { repensar: 'repensando', reconstruir: 'reconstruindo', pintar: 'pintando' };

/** O texto do foco (hover, leitor de tela): quem, quando, o que mudou (resumo, telas, arquivos) e a branch. */
export function textoDaPassagem(p: Passagem, agora: number): string {
  const agoraMesmo = p.aberta || trabalhandoAgora(p, agora);
  const linhas = [
    agoraMesmo ? `${p.quem}: ${VERBO_AGORA[p.gesto]} agora` : `${p.quem} esteve aqui ${haQuanto(agora - p.fim)} (${VERBO_PASSADO[p.gesto]})`,
    ...p.assuntos.slice(0, 3),
  ];
  if (p.telas.length) linhas.push(`Telas: ${p.telas.join(', ')}`);
  if (p.commits) linhas.push(`${p.commits} commit${p.commits > 1 ? 's' : ''}, ${p.nArquivos} arquivo${p.nArquivos === 1 ? '' : 's'}${p.arquivos.length ? `: ${p.arquivos.slice(0, 4).join(', ')}` : ''}`);
  if (p.branch) linhas.push(`Branch ${p.branch}${p.sha ? ` · ${p.sha}` : ''}`);
  return linhas.join('\n');
}
