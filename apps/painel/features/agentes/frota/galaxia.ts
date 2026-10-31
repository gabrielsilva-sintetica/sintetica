// Galáxia da frota (D1c): a disposição dos corpos, separada do desenho para ser testada.
// A narrativa, de dentro para fora: o sol (o Vega, cérebro do painel); o anel dos bots centrais do Grok como estações de
// batalha (o Cobaia, bot de testes, menor e um pouco mais longe), cada uma com o feixe para o sol e a linha de comando
// para os planetas onde estão os bots e agentes que ela criou ou hospeda; as estações de comando do Vega nos maiores vãos
// desse anel, com naves só onde há tráfego de verdade, no sentido dos dados (pedido indo, resultado voltando); a órbita dos
// projetos com agentes, espalhados por igual em volta do sol; por fora, o cinturão dos projetos ainda sem agente, menores.
// Cada projeto de cliente é um planeta, com os bots de tarefa como estações e os agentes como luas; os projetos da
// própria Sintetica (internos e produtos, como Veluna e Distilla) são estações perto da sede; e o Painel A2A é a sede da
// Sintetica, no canto: os agentes dele em volta, os módulos da infraestrutura real (banco, API, tela, código, arquivos)
// em órbita, o feixe até o sol e naves para todos os corpos com tráfego (Gabriel, 2026-10-30).
// Hierarquia da frota (2026-10-30): Diretores (estações de batalha e de tarefa), Gerentes (cruzadores), Workers (drones) e
// Indústrias (estaleiros e fundições) ficam onde estão; os Especialistas (Distilla, Veluna, Zombee, Prompt-Lens) ficam
// FORA da hierarquia, no cinturão do canto oposto à sede, cada um com a estação própria e um feixe direto ao sol (é o
// Vega quem os chama); os ainda em homologação aparecem tracejados. Muitos projetos se dividem em
// sistemas solares (até PLANETAS_POR_SISTEMA cada). Dois formatos: paisagem (computador e tablet) e retrato (celular),
// a mesma narrativa com as elipses deitadas ou em pé.
import { ehBot, ehCentral, type AgenteDaFrota, type Frota } from './frota-api';
import { PECAS, type IdDaPeca } from '../../../components/pecas/catalogo';

export const LARGURA = 1000;
export const ALTURA = 720;
export const CX = LARGURA / 2;
export const CY = ALTURA / 2;

export type Formato = 'paisagem' | 'retrato';

/** Medidas do desenho: viewBox, centro e as elipses de cada anel. */
export interface Geometria {
  formato: Formato;
  largura: number;
  altura: number;
  cx: number;
  cy: number;
  /** achatamento dos anéis internos (centrais e estações do Vega): x = raio × kx, y = raio × ky */
  kx: number;
  ky: number;
  /** órbita dos projetos com agentes */
  planetas: { rx: number; ry: number };
  /** cinturão dos projetos sem agente */
  cinturao: { rx: number; ry: number };
}

export function geometria(formato: Formato = 'paisagem'): Geometria {
  return formato === 'retrato'
    ? { formato, largura: 720, altura: 1000, cx: 360, cy: 500, kx: 0.92, ky: 1.12, planetas: { rx: 268, ry: 372 }, cinturao: { rx: 300, ry: 432 } }
    : { formato, largura: LARGURA, altura: ALTURA, cx: CX, cy: CY, kx: 1, ky: 0.8, planetas: { rx: 380, ry: 270 }, cinturao: { rx: 430, ry: 304 } };
}
export const PLANETAS_POR_SISTEMA = 10;
/** janela em que uma mensagem ainda conta como tráfego na rota (nave voando) */
export const MINUTOS_DE_TRAFEGO = 30;

/**
 * O planeta de cada projeto (Gabriel, 2026-10-30): projeto com marca real tem planeta próprio, desenhado no GPT com a
 * logo da empresa como parte do planeta (nada da marca do Vega), peça `planeta-<slug>` no catálogo. Projeto ainda sem
 * planeta próprio fica numa das variações genéricas, estável pelo slug, até o VEGA Retro fazer o dele
 * (docs/integracoes/pecas-visuais.md §5).
 */
export function pecaDoPlaneta(chave: string, variacao: number): IdDaPeca {
  const propria = `planeta-${chave}`;
  return (propria in PECAS ? propria : `planeta-${variacao}`) as IdDaPeca;
}

/** A estação de um projeto da Sintetica: a própria (com a logo do projeto) ou a estação genérica. */
export function pecaDaEstacao(chave: string): IdDaPeca {
  const propria = `estacao-${chave}`;
  return (propria in PECAS ? propria : 'estacao') as IdDaPeca;
}

/** O projeto que é a sede da Sintetica (o próprio painel). */
export const SEDE = 'painel-a2a';
const SEDE_TAMANHO = 84;

/** Projeto da própria Sintetica (interno ou produto) vira estação; o resto (clientes) vira planeta. */
export const ehDaSintetica = (tipo: string | null | undefined): boolean => tipo === 'internal' || tipo === 'product';

/** Os módulos da infraestrutura real em órbita da sede. */
export interface Servico {
  id: string;
  nome: string;
  papel: string;
  peca: IdDaPeca;
}
const TODOS_OS_SERVICOS: Servico[] = [
  { id: 'supabase', nome: 'Supabase', papel: 'Banco de dados do painel, da frota e do Vega', peca: 'servico-supabase' as IdDaPeca },
  { id: 'fly', nome: 'Fly.io', papel: 'API do painel e o Vega rodando', peca: 'servico-flydotio' as IdDaPeca },
  { id: 'vercel', nome: 'Vercel', papel: 'A tela do painel publicada', peca: 'servico-vercel' as IdDaPeca },
  { id: 'github', nome: 'GitHub', papel: 'O código do painel e dos agentes', peca: 'servico-github' as IdDaPeca },
  { id: 'drive', nome: 'Google Drive', papel: 'Pastas e arquivos dos clientes', peca: 'servico-googledrive' as IdDaPeca },
];
/** Só os módulos que já têm peça no catálogo. */
export const SERVICOS: Servico[] = TODOS_OS_SERVICOS.filter((sv) => sv.peca in PECAS);

export interface Sede {
  chave: string;
  nome: string;
  x: number;
  y: number;
  tamanho: number;
  /** os agentes do Painel A2A (as sessões e workers deste trabalho, os bots de tarefa dele) */
  luas: Lua[];
  ativo: boolean;
  fluxo: Planeta['fluxo'];
  /** órbita dos módulos de serviço */
  orbitaDosServicos: number;
  /** planetas e estações com tráfego agora: as naves da sede voam para eles */
  destinos: string[];
}

/** Quantas variações de planeta existem em public/painel/galaxia (planeta-1..N). */
export const VARIACOES_DE_PLANETA = 6;

export interface Lua {
  a: AgenteDaFrota;
  /** raio da órbita em volta do corpo pai */
  orbita: number;
  /** ângulo inicial em graus */
  angulo: number;
  /** segundos por volta */
  volta: number;
  tamanho: number;
  /**
   * estacao = bot de tarefa (diretor); worker = chat de navegador (drone); fabrica = máquina que sobe, constrói e
   * devolve uma branch (estaleiro: Cursor Cloud, Colab, VM); lua = os outros (gerentes e especialistas, satélite com a
   * logo). Pela camada do banco (2026-10-30).
   */
  tipo: 'estacao' | 'lua' | 'worker' | 'fabrica' | 'cruzador';
  /** indústria: estaleiro (código) ou fundição (GPU) */
  industria?: 'estaleiro' | 'fundicao';
  /** worker ou fábrica que acabou de entregar (mensagem de volta nos últimos MINUTOS_DE_TRAFEGO): a carga voa até quem o comanda */
  entregando?: boolean;
  /** estação de um bot de tarefa: os agentes que ele hospeda orbitam a própria estação (que orbita o planeta) */
  luas?: Lua[];
}

export interface Comando {
  a: AgenteDaFrota;
  x: number;
  y: number;
  tamanho: number;
  /** o Cobaia (papel legacy): bot de testes da frota, estação menor e mais afastada */
  cobaia: boolean;
  luas: Lua[];
  /** planetas onde estão bots ou agentes que este central criou ou hospeda (a linha de comando) */
  destinos: string[];
}

export interface Planeta {
  chave: string;
  nome: string;
  x: number;
  y: number;
  tamanho: number;
  variacao: number;
  luas: Lua[];
  ativo: boolean;
  /** projeto ainda sem agente: planeta menor e apagado */
  vazio: boolean;
  /**
   * Para onde os dados estão indo agora, pela última mensagem do projeto nos últimos MINUTOS_DE_TRAFEGO (ou um agente
   * trabalhando): 'ida' = o Vega mandou pedido (nave sai da estação do Vega para o planeta); 'volta' = o agente
   * respondeu (nave volta do planeta com o resultado); null = sem tráfego (rota apagada, sem nave).
   */
  fluxo: 'ida' | 'volta' | null;
  /** a peça do planeta: a própria do projeto (com a logo da empresa) ou a variação genérica */
  peca: IdDaPeca;
  /** planeta (cliente) ou estação (projeto da própria Sintetica, perto da sede) */
  forma: 'planeta' | 'estacao';
}

export interface EstacaoDoVega {
  id: string;
  x: number;
  y: number;
  /** planetas com tráfego agora (pedido indo ou resultado voltando): as naves desta estação voam para eles */
  destinos: string[];
}

/** Um especialista (camada agente): estação própria fora da hierarquia, ligada direto ao sol. */
export interface Especialista {
  slug: string;
  nome: string;
  /** o nome na galáxia, do Manual de Bordo ("Especialista · Front-end") */
  narrativa: string | null;
  status: 'homologado' | 'candidato' | 'fora';
  x: number;
  y: number;
  tamanho: number;
  /** a estação própria (Distilla, Veluna) ou a estação genérica */
  peca: IdDaPeca;
  /** o projeto do especialista, quando existe: os agentes dele orbitam a estação e o clique foca o projeto */
  projeto: string | null;
  luas: Lua[];
  ativo: boolean;
}

/** O que a galáxia sabe dos especialistas (do Manual de Bordo; sem ele, os homologados conhecidos). */
export interface FichaDeEspecialista {
  slug: string;
  nome: string;
  narrativa: string | null;
  status: 'homologado' | 'candidato' | 'fora';
}

export const ESPECIALISTAS_PADRAO: FichaDeEspecialista[] = [
  { slug: 'distilla', nome: 'Distilla', narrativa: 'Especialista · Front-end', status: 'homologado' },
  { slug: 'veluna', nome: 'Veluna', narrativa: 'Especialista', status: 'homologado' },
  // o Spider (2026-10-30): estação própria com a teia; aparece cheio com a recomendação (Especialista, prata-aço) mesmo antes do OK
  { slug: 'spider', nome: 'Spider', narrativa: 'Especialista · Teia, debugging e eficiência', status: 'candidato' },
];

/** O projeto de cada especialista que já tem projeto no painel (a estação dele é a do projeto). */
export const PROJETO_DO_ESPECIALISTA: Record<string, string> = {
  distilla: 'aprendizado-frontend',
  veluna: 'veluna',
  zombee: 'zombee',
  'prompt-lens': 'prompt-lens',
};

export interface Sistema {
  nome: string;
  geo: Geometria;
  comandos: Comando[];
  estacoes: EstacaoDoVega[];
  /** o cinturão dos especialistas (só no primeiro sistema) */
  especialistas: Especialista[];
  /** planetas dos clientes e, no primeiro sistema, as estações dos projetos da Sintetica */
  planetas: Planeta[];
  /** a sede da Sintetica (só no primeiro sistema) */
  sede: Sede | null;
}

/** Número estável a partir de um texto (mesma frota, mesmo desenho). */
export function hash(t: string): number {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Os corpos em volta de um planeta ou de um bot central. Cada bot de tarefa vira uma estação, e os agentes que ele
 * hospeda orbitam a própria estação (a estação orbita o planeta); os agentes sem bot ali ficam como luas do corpo, mais
 * perto dele. Assim cada agente fica junto de quem o comanda.
 */
/** Um agente vira worker (drone) quando é da camada worker: um chat aberto numa guia de navegador. */
export function ehWorker(a: AgenteDaFrota): boolean {
  return a.camada === 'worker';
}

/** Indústria (camada fabrica): máquina que sobe, executa e some (Cursor Cloud, Colab, VM). */
export const ehFabrica = (a: AgenteDaFrota): boolean => a.camada === 'fabrica';

/** Gerente (cruzador): coder de desktop (Claude Code, Antigravity, GPT de desktop, Cursor CLI, terminal). */
export const ehGerente = (a: AgenteDaFrota): boolean => a.camada === 'gerente';

const PROVEDORES_DE_GPU = new Set(['kaggle', 'lightning', 'modal', 'colab']);
/** A indústria de GPU (Colab, Kaggle, Lightning, Modal) é fundição; a de código (Cursor Cloud, Codespaces, VMs) é estaleiro. */
export function industriaDo(a: Pick<AgenteDaFrota, 'tipo' | 'provedor'>): 'estaleiro' | 'fundicao' {
  return a.tipo === 'colab' || PROVEDORES_DE_GPU.has(a.provedor ?? '') ? 'fundicao' : 'estaleiro';
}

function entregouAgora(a: AgenteDaFrota, agora: number): boolean {
  const u = a.ultimaMensagem;
  return !!u && u.volta && Date.parse(u.em) >= agora - MINUTOS_DE_TRAFEGO * 60_000;
}

function corpoDoAgente(a: AgenteDaFrota, agora: number): Pick<Lua, 'tipo' | 'entregando' | 'industria'> {
  if (ehWorker(a)) return { tipo: 'worker', entregando: entregouAgora(a, agora) };
  if (ehFabrica(a)) return { tipo: 'fabrica', industria: industriaDo(a), entregando: entregouAgora(a, agora) };
  if (ehGerente(a)) return { tipo: 'cruzador' };
  return { tipo: 'lua' };
}

function luasDe(filhos: AgenteDaFrota[], raioBase: number, agora: number): Lua[] {
  const estacoes = filhos.filter((f) => ehBot(f));
  const slugsDasEstacoes = new Set(estacoes.map((e) => e.slug));
  const soltas = filhos.filter((f) => !ehBot(f) && !(f.pai && slugsDasEstacoes.has(f.pai.slug)));
  const saida: Lua[] = [];
  soltas.forEach((a, i) =>
    saida.push({
      a,
      orbita: raioBase + 16 + (i % 2) * 12,
      angulo: (360 / Math.max(soltas.length, 1)) * i + (hash(a.slug) % 30),
      volta: 50 + (hash(a.slug) % 50),
      tamanho: ehFabrica(a) ? 28 : ehGerente(a) ? 26 : 22,
      ...corpoDoAgente(a, agora),
    }),
  );
  const raioDasEstacoes = raioBase + (soltas.length ? 52 : 34);
  estacoes.forEach((a, i) => {
    const hospedados = filhos.filter((f) => !ehBot(f) && f.pai?.slug === a.slug);
    saida.push({
      a,
      orbita: raioDasEstacoes,
      angulo: (360 / Math.max(estacoes.length, 1)) * i + (hash(a.slug) % 40),
      volta: 110 + (hash(a.slug) % 40),
      tamanho: 30,
      tipo: 'estacao',
      luas: hospedados.map((h, j) => ({
        a: h,
        orbita: 26 + (j % 2) * 9,
        angulo: (360 / Math.max(hospedados.length, 1)) * j + (hash(h.slug) % 30),
        volta: 24 + (hash(h.slug) % 18),
        tamanho: ehFabrica(h) ? 21 : ehGerente(h) ? 20 : 16,
        ...corpoDoAgente(h, agora),
      })),
    });
  });
  return saida;
}

/** Todos os corpos de um planeta ou central, com os agentes que orbitam as estações (para listas e contagens). */
export function todosOsCorpos(luas: Lua[]): Lua[] {
  return luas.flatMap((l) => [l, ...todosOsCorpos(l.luas ?? [])]);
}

/** Até onde vão as órbitas em volta do corpo (o nome do planeta fica logo abaixo, sem bater numa estação). */
export function alcanceDasOrbitas(luas: Lua[]): number {
  return luas.reduce((m, l) => Math.max(m, l.orbita + Math.max(l.tamanho / 2, alcanceDasOrbitas(l.luas ?? []) + 8)), 0);
}

/** Sentido do tráfego de dados de um projeto agora (ver Planeta.fluxo). */
export function fluxoDoProjeto(membros: AgenteDaFrota[], agora: number): Planeta['fluxo'] {
  const limite = agora - MINUTOS_DE_TRAFEGO * 60_000;
  const ultima = membros
    .map((m) => m.ultimaMensagem)
    .filter((u): u is NonNullable<typeof u> => !!u && Date.parse(u.em) >= limite)
    .sort((a, b) => Date.parse(b.em) - Date.parse(a.em))[0];
  if (ultima) return ultima.volta ? 'volta' : 'ida';
  return membros.some((m) => m.status === 'busy') ? 'ida' : null;
}

/**
 * Vaga de cada planeta na órbita (0..n-1): os com agentes se espalham por igual em volta do sol (as rotas saem das duas
 * estações do Vega, nada se amontoa num lado); os vazios ficam com as vagas que sobram, no cinturão de fora.
 */
export function vagasNaOrbita(chaves: string[], temAgentes: (c: string) => boolean): Map<string, number> {
  const n = Math.max(chaves.length, 1);
  const cheios = chaves.filter(temAgentes);
  const ocupadas = new Set<number>();
  const vaga = new Map<string, number>();
  cheios.forEach((c, i) => {
    const alvo = Math.round((i * n) / cheios.length) % n;
    let v = alvo;
    for (let d = 0; ocupadas.has(v); d++) v = (alvo + (d % 2 ? -(d + 1) / 2 : d / 2 + 1) + n) % n;
    ocupadas.add(v);
    vaga.set(c, v);
  });
  const livres = Array.from({ length: n }, (_, i) => i).filter((i) => !ocupadas.has(i));
  chaves.filter((c) => !vaga.has(c)).forEach((c, i) => vaga.set(c, livres[i]!));
  return vaga;
}

/** Monta os sistemas solares da frota. O primeiro sistema leva os centrais; os outros, só planetas. */
export function montarGalaxia(
  f: Frota,
  formato: Formato = 'paisagem',
  agora: number = Date.now(),
  fichas: FichaDeEspecialista[] = ESPECIALISTAS_PADRAO,
): Sistema[] {
  const geo = geometria(formato);
  const { cx, cy, kx, ky } = geo;
  const porSlug = new Map(f.agentes.map((a) => [a.slug, a]));
  const filhosDe = (slug: string) => f.agentes.filter((x) => x.pai?.slug === slug && x.tipo !== 'panel_agent');

  // centrais e o Cobaia: estações de batalha em volta do sol
  const centrais = f.agentes.filter((a) => ehBot(a) && (ehCentral(a) || a.papel === 'legacy'));
  const ordem = ['machine', 'task_giver', 'vega_chat', 'vega_retro', 'legacy'];
  centrais.sort((a, b) => ordem.indexOf(a.papel ?? '') - ordem.indexOf(b.papel ?? ''));
  const comandos: Comando[] = centrais.map((a, i) => {
    const cobaia = a.papel === 'legacy';
    const ang = (-135 + i * (360 / Math.max(centrais.length, 1))) * (Math.PI / 180);
    const r = cobaia ? 205 : 172;
    const tamanho = cobaia ? 62 : 84;
    // filhos sem projeto ficam com o bot central; os com projeto vão para o planeta (e ganham a linha de comando)
    const filhos = filhosDe(a.slug);
    const semProjeto = filhos.filter((x) => !x.projeto);
    const destinos = [...new Set(filhos.map((x) => x.projeto?.slug).filter((x): x is string => !!x))].sort();
    return { a, x: cx + r * kx * Math.cos(ang), y: cy + r * ky * Math.sin(ang), tamanho, cobaia, luas: luasDe(semProjeto, tamanho / 2 + 6, agora), destinos };
  });

  // planetas: um por projeto com bot de tarefa ou agente
  const grupos = new Map<string, { nome: string; membros: AgenteDaFrota[] }>();
  for (const a of f.agentes) {
    if (ehBot(a) && (ehCentral(a) || a.papel === 'legacy')) continue;
    if (a.tipo === 'panel_agent') continue;
    const pai = a.pai ? porSlug.get(a.pai.slug) : undefined;
    const projeto = a.projeto ?? pai?.projeto ?? null;
    if (!projeto) continue; // sem projeto: lua do bot central (acima) ou fica de fora
    // agente cujo pai é bot de tarefa do mesmo projeto vira lua do planeta (a estação já representa o bot)
    const g = grupos.get(projeto.slug) ?? { nome: projeto.nome, membros: [] };
    g.membros.push(a);
    grupos.set(projeto.slug, g);
  }
  const nomeDoProjeto = new Map(f.projetos.map((p) => [p.slug, p.nome]));
  const tipoDoProjeto = new Map(f.projetos.map((p) => [p.slug, p.tipo]));
  // todo projeto entra (os sem agente ainda ficam menores e apagados); os com agentes vêm primeiro
  for (const p of f.projetos) if (!grupos.has(p.slug)) grupos.set(p.slug, { nome: p.nome, membros: [] });
  const todasAsChaves = [...grupos.keys()];
  const temSede = todasAsChaves.includes(SEDE) && f.projetos.some((p) => p.slug === SEDE);
  // os projetos dos especialistas saem das estações da sede: viram o cinturão dos especialistas
  const fichasVisiveis = fichas.filter((e) => e.status !== 'fora');
  const projetosDosEspecialistas = new Set(fichasVisiveis.map((e) => PROJETO_DO_ESPECIALISTA[e.slug]).filter((x): x is string => !!x));
  const daSintetica = todasAsChaves.filter((c) => c !== SEDE && !projetosDosEspecialistas.has(c) && ehDaSintetica(tipoDoProjeto.get(c))).sort((a, b) =>
    (nomeDoProjeto.get(a) ?? a).localeCompare(nomeDoProjeto.get(b) ?? b, 'pt-BR'),
  );
  const chaves = todasAsChaves.filter((c) => !(temSede && c === SEDE) && !daSintetica.includes(c) && !projetosDosEspecialistas.has(c)).sort(
    (a, b) =>
      Number(grupos.get(b)!.membros.length > 0) - Number(grupos.get(a)!.membros.length > 0) ||
      (nomeDoProjeto.get(a) ?? a).localeCompare(nomeDoProjeto.get(b) ?? b, 'pt-BR'),
  );

  const sistemas: Sistema[] = [];
  let sedeDoSistema: Sede | null = null;
  for (let s = 0; s === 0 || s * PLANETAS_POR_SISTEMA < chaves.length; s++) {
    sedeDoSistema = null;
    const destes = chaves.slice(s * PLANETAS_POR_SISTEMA, (s + 1) * PLANETAS_POR_SISTEMA);
    const vagaDe = vagasNaOrbita(destes, (c) => grupos.get(c)!.membros.length > 0);
    const n = Math.max(destes.length, 1);
    const planetas: Planeta[] = destes.map((chave) => {
      const g = grupos.get(chave)!;
      const vazio = g.membros.length === 0;
      const ang = (-90 + 22 + vagaDe.get(chave)! * (360 / n)) * (Math.PI / 180);
      const anel = vazio ? geo.cinturao : geo.planetas;
      const tamanho = vazio ? 40 : Math.min(88, 56 + g.membros.length * 5);
      return {
        chave,
        nome: nomeDoProjeto.get(chave) ?? g.nome,
        x: cx + anel.rx * Math.cos(ang),
        y: cy + anel.ry * Math.sin(ang),
        tamanho,
        variacao: (hash(chave) % VARIACOES_DE_PLANETA) + 1,
        luas: luasDe(g.membros, tamanho / 2 + 4, agora),
        ativo: g.membros.some((m) => m.status === 'busy'),
        vazio,
        fluxo: fluxoDoProjeto(g.membros, agora),
        peca: pecaDoPlaneta(chave, (hash(chave) % VARIACOES_DE_PLANETA) + 1),
        forma: 'planeta' as const,
      };
    });
    // estações do Vega: duas, nos dois maiores vãos entre as estações de batalha (nada se sobrepõe); cada planeta com
    // agentes e tráfego agora recebe as naves da estação mais perto (sem tráfego, sem nave)
    const angulos = comandos.length && s === 0 ? comandos.map((c) => Math.atan2((c.y - cy) / ky, (c.x - cx) / kx)).sort((a, b) => a - b) : [0, Math.PI];
    const vaos = angulos.map((a, i) => {
      const prox = i + 1 < angulos.length ? angulos[i + 1]! : angulos[0]! + 2 * Math.PI;
      return { meio: (a + prox) / 2, tamanho: prox - a };
    });
    vaos.sort((a, b) => b.tamanho - a.tamanho);
    const posicoes = vaos.slice(0, 2).map((v) => ({ x: cx + 272 * kx * Math.cos(v.meio), y: cy + 272 * ky * Math.sin(v.meio) }));
    const estacoes: EstacaoDoVega[] = posicoes.map((pos, i) => ({ id: `vega-${i + 1}`, ...pos, destinos: [] }));
    if (s === 0) {
      const sede = temSede ? montarSede(grupos.get(SEDE)!.membros, nomeDoProjeto.get(SEDE) ?? 'Painel A2A', geo, agora) : null;
      if (sede) {
        planetas.push(...estacoesDaSintetica(daSintetica, grupos, nomeDoProjeto, sede, geo, agora));
        sede.destinos = planetas.filter((p) => !p.vazio && p.fluxo).map((p) => p.chave);
      } else {
        planetas.push(...estacoesDaSintetica(daSintetica, grupos, nomeDoProjeto, null, geo, agora));
      }
      sedeDoSistema = sede;
    }
    for (const p of planetas) {
      if (p.vazio || !p.fluxo || p.forma === 'estacao') continue;
      const perto = estacoes.reduce((m, e) => (Math.hypot(e.x - p.x, e.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? e : m), estacoes[0]!);
      perto.destinos.push(p.chave);
    }
    const especialistas = s === 0 ? cinturaoDosEspecialistas(fichasVisiveis, grupos, geo, agora) : [];
    sistemas.push({ nome: s === 0 ? 'Sistema Sintetica' : `Sistema ${s + 1}`, geo, comandos: s === 0 ? comandos : [], estacoes, planetas, sede: sedeDoSistema, especialistas });
  }
  return sistemas;
}

/**
 * O cinturão dos especialistas no canto de cima à esquerda (o oposto da sede): fora da hierarquia, em leque a partir do
 * canto, cada um com a estação própria. Os homologados vêm primeiro; os candidatos, depois (tracejados no desenho).
 */
function cinturaoDosEspecialistas(
  fichas: FichaDeEspecialista[],
  grupos: Map<string, { nome: string; membros: AgenteDaFrota[] }>,
  geo: Geometria,
  agora: number,
): Especialista[] {
  if (!fichas.length) return [];
  // o Spider (a teia que liga todos) abre o leque; depois os homologados e, por fim, os candidatos
  const ordenadas = [...fichas].sort((a, b) => Number(a.slug !== 'spider') - Number(b.slug !== 'spider') || Number(a.status !== 'homologado') - Number(b.status !== 'homologado'));
  const ox = geo.formato === 'retrato' ? 70 : 76;
  const oy = geo.formato === 'retrato' ? 92 : 70;
  const rumo = Math.atan2(geo.cy - oy, geo.cx - ox);
  const abertura = Math.min(1.6, 0.5 * (ordenadas.length - 1));
  return ordenadas.map((e, i) => {
    const projeto = PROJETO_DO_ESPECIALISTA[e.slug] ?? null;
    const membros = (projeto && grupos.get(projeto)?.membros) || [];
    const tamanho = e.slug === 'spider' ? 74 : e.status === 'homologado' ? Math.min(60, 48 + membros.length * 4) : 38;
    const ang = rumo + (ordenadas.length === 1 ? 0 : -abertura / 2 + (abertura * i) / (ordenadas.length - 1));
    // o Spider fica mais para dentro da galáxia (a teia sai dele), longe do aperto dos outros especialistas
    const d = e.slug === 'spider' ? 132 : 34 + tamanho / 2 + (i % 2) * 34;
    const propria = projeto ? pecaDaEstacao(projeto) : null;
    return {
      slug: e.slug,
      nome: e.nome,
      narrativa: e.narrativa,
      status: e.status,
      x: ox + d * Math.cos(ang),
      y: oy + d * Math.sin(ang),
      tamanho,
      peca: propria ?? ('estacao' as IdDaPeca),
      projeto: projeto && grupos.has(projeto) ? projeto : null,
      luas: luasDe(membros, tamanho / 2 + 4, agora),
      ativo: membros.some((m) => m.status === 'busy'),
    };
  });
}

/** A sede no canto de baixo à direita (longe dos planetas): os módulos de serviço perto e os agentes do painel em volta. */
function montarSede(membros: AgenteDaFrota[], nome: string, geo: Geometria, agora: number): Sede {
  const x = geo.formato === 'retrato' ? geo.largura - 96 : geo.largura - 104;
  const y = geo.formato === 'retrato' ? geo.altura - 104 : geo.altura - 96;
  const orbitaDosServicos = SEDE_TAMANHO / 2 + 16;
  return {
    chave: SEDE,
    nome,
    x,
    y,
    tamanho: SEDE_TAMANHO,
    luas: luasDe(membros, orbitaDosServicos + 22, agora),
    ativo: membros.some((m) => m.status === 'busy'),
    fluxo: fluxoDoProjeto(membros, agora),
    orbitaDosServicos,
    destinos: [],
  };
}

/** Os projetos da Sintetica como estações num arco entre a sede e o sol, depois das órbitas da sede. */
function estacoesDaSintetica(
  chaves: string[],
  grupos: Map<string, { nome: string; membros: AgenteDaFrota[] }>,
  nomeDoProjeto: Map<string, string>,
  sede: Sede | null,
  geo: Geometria,
  agora: number,
): Planeta[] {
  if (!chaves.length) return [];
  const ox = sede?.x ?? geo.largura - 104;
  const oy = sede?.y ?? geo.altura - 96;
  const rumo = Math.atan2(geo.cy - oy, geo.cx - ox);
  const alcance = (sede ? Math.max(sede.orbitaDosServicos, alcanceDasOrbitas(sede.luas)) : 40) + 46;
  const abertura = Math.min(1.25, 0.5 * (chaves.length - 1));
  return chaves.map((chave, i) => {
    const g = grupos.get(chave)!;
    const vazio = g.membros.length === 0;
    const tamanho = vazio ? 44 : Math.min(64, 48 + g.membros.length * 4);
    const ang = rumo + (chaves.length === 1 ? 0 : -abertura / 2 + (abertura * i) / (chaves.length - 1));
    const d = alcance + tamanho / 2 + (i % 2) * 18;
    return {
      chave,
      nome: nomeDoProjeto.get(chave) ?? g.nome,
      x: ox + d * Math.cos(ang),
      y: oy + d * Math.sin(ang),
      tamanho,
      variacao: 1,
      luas: luasDe(g.membros, tamanho / 2 + 4, agora),
      ativo: g.membros.some((m) => m.status === 'busy'),
      vazio,
      fluxo: fluxoDoProjeto(g.membros, agora),
      peca: pecaDaEstacao(chave),
      forma: 'estacao' as const,
    };
  });
}
