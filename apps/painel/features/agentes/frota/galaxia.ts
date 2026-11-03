// Galáxia da frota (D1c): a disposição dos corpos, separada do desenho para ser testada.
// Nada aqui é sorteado: cada posição nasce de um dado e carrega o `porque` que a tela mostra (critérios em POSICOES.md).
// A narrativa, de dentro para fora: o sol (o Vega, cérebro do painel); o anel dos bots centrais do Grok como estações de
// batalha (o Cobaia, bot de testes, menor e um pouco mais longe), cada uma com o feixe para o sol e a linha de comando
// para os planetas onde estão os bots e agentes que ela criou ou hospeda; as estações de comando do Vega nos vãos entre os
// planetas de maior tráfego, com naves só onde há tráfego de verdade, no sentido dos dados (pedido indo, resultado
// voltando); a órbita dos projetos com agentes, cada um do lado de quem o comanda; por fora, o cinturão dos projetos
// ainda sem agente, menores, na fila do Task Giver (quem tem mais tarefa em aberto entra primeiro).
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
import { ehBot, ehCentral, FUNCAO_DO_PAPEL, type AgenteDaFrota, type Frota, type SecaoDoProjeto } from './frota-api';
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
  /** quanto o mundo foi esticado em volta do sol (mais espaço entre os corpos; os corpos mantêm o tamanho) */
  espaco: number;
  /** raios dos anéis de dentro (já com o espaço): diretores centrais, Cobaia e estações do Vega */
  aneis: { central: number; cobaia: number; vega: number };
}

/** Espaço entre os núcleos (Gabriel, 2026-10-30: "mais espaço entre os núcleos"): o mundo cresce, os corpos não. */
export const ESPACO = { paisagem: 1.6, retrato: 1.45 } as const;

export function geometria(formato: Formato = 'paisagem'): Geometria {
  const e = ESPACO[formato];
  const aneis = { central: 172 * e, cobaia: 205 * e, vega: 272 * e };
  return formato === 'retrato'
    ? { formato, largura: 720, altura: 1000, cx: 360, cy: 500, kx: 0.92, ky: 1.12, planetas: { rx: 268 * e, ry: 372 * e }, cinturao: { rx: 300 * e, ry: 432 * e }, espaco: e, aneis }
    : { formato, largura: LARGURA, altura: ALTURA, cx: CX, cy: CY, kx: 1, ky: 0.8, planetas: { rx: 380 * e, ry: 270 * e }, cinturao: { rx: 430 * e, ry: 304 * e }, espaco: e, aneis };
}
/** Distâncias entre corpos vizinhos (estações da sede, leque dos especialistas) crescem um pouco menos que o mundo. */
const folga = (geo: Geometria) => 1 + (geo.espaco - 1) * 0.7;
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
  /** o `slug` da conexão real deste serviço (GET connections): estado e latência da última verificação */
  conexao: string;
}
const TODOS_OS_SERVICOS: Servico[] = [
  { id: 'supabase', nome: 'Supabase', papel: 'Banco de dados do painel, da frota e do Vega', peca: 'estacao-servico-supabase' as IdDaPeca, conexao: 'supabase' },
  { id: 'fly', nome: 'Fly.io', papel: 'API do painel e o Vega rodando', peca: 'estacao-servico-fly' as IdDaPeca, conexao: 'fly' },
  { id: 'vercel', nome: 'Vercel', papel: 'A tela do painel publicada', peca: 'estacao-servico-vercel' as IdDaPeca, conexao: 'vercel' },
  { id: 'github', nome: 'GitHub', papel: 'O código do painel e dos agentes', peca: 'estacao-servico-github' as IdDaPeca, conexao: 'github' },
  { id: 'drive', nome: 'Google Drive', papel: 'Pastas e arquivos dos clientes', peca: 'estacao-servico-googledrive' as IdDaPeca, conexao: 'google-drive' },
];
/** Só os módulos que já têm peça no catálogo. */
export const SERVICOS: Servico[] = TODOS_OS_SERVICOS.filter((sv) => sv.peca in PECAS);
/** Tamanho (do corpo) de cada estação de serviço em volta da sede. */
export const TAMANHO_DO_SERVICO = 46;

/** Onde cada estação de serviço fica em volta da sede: o anel começa no alto e segue no sentido horário, parado (docas e naves ficam no lugar). */
export function posicaoDosServicos(sede: { x: number; y: number; orbitaDosServicos: number }): { servico: Servico; x: number; y: number }[] {
  return SERVICOS.map((servico, i) => {
    const ang = (-90 + (360 / SERVICOS.length) * i) * GRAU;
    return { servico, x: sede.x + Math.cos(ang) * sede.orbitaDosServicos, y: sede.y + Math.sin(ang) * sede.orbitaDosServicos };
  });
}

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
  porque: string;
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
  /** por que ele está neste lugar (dado real que justifica a posição); a tela mostra no cartão */
  porque: string;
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
  /** direção dele em volta do sol, em graus (o planeta que ele comanda fica deste lado) */
  angulo: number;
  porque: string;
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
  /** as seções reais do projeto (Admin, App, Site...) como bases na superfície; critério em POSICOES.md */
  secoes?: SecaoNoPlaneta[];
  porque: string;
}

/** Uma seção do projeto como estrutura viva no chão do planeta (frente 2 da galáxia viva): região, cidade, complexo ou
 *  obra, pelo tamanho real. x e y são relativos ao centro do planeta, em unidades do mundo, no chão que gira com a
 *  superfície; `corpo` é a chave do contrato de níveis de detalhe (secoes/<projeto>--<seção>). */
export interface SecaoNoPlaneta {
  s: SecaoDoProjeto;
  corpo: string;
  x: number;
  y: number;
  /** diâmetro, em unidades do mundo */
  tamanho: number;
  /** a forma no terreno, pelo tamanho do projeto: região (o núcleo), cidade, complexo (prédios) ou obra (sem código) */
  escala: 'regiao' | 'cidade' | 'complexo' | 'obra';
  /** algum agente trabalhando nela agora */
  ativo: boolean;
  /** agentes da frota marcados nesta seção */
  agentes: string[];
  porque: string;
}

export interface EstacaoDoVega {
  id: string;
  x: number;
  y: number;
  /** planetas com tráfego agora (pedido indo ou resultado voltando): as naves desta estação voam para eles */
  destinos: string[];
  porque: string;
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
  porque: string;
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

/** O que a galáxia usa além da frota para pôr cada corpo no seu lugar. */
export interface ContextoDaGalaxia {
  /** Tarefas em aberto de cada cliente (da Carteira), pelo slug do projeto dele: a ordem da fila do Task Giver. */
  tarefasAbertas?: Map<string, number>;
}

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

/**
 * Por que um agente do painel (gerenciado da Claude Platform, Atlas, o agente do Vega) fica onde fica: o especialista cujo
 * trabalho ele faz (`<especialista>-gerenciado/a`) ou a sede, que é onde mora o que o painel roda (Fly, VPS). Dado: host
 * (`onde`), conta e quem o criou (`pai`).
 */
function porqueDoAgenteDoPainel(a: AgenteDaFrota, dono: string): string {
  const onde = a.onde ? `roda em ${a.onde}` : 'roda no painel';
  return `Agente do painel (${onde}${a.conta ? `, conta ${a.conta}` : ''})${a.pai ? `, criado por ${a.pai.nome}` : ''}: orbita ${dono} porque ${/(gerenciad[oa])$/.test(a.slug) && dono !== 'Painel A2A' ? `é a versão gerenciada de ${dono}` : 'é onde mora o que o painel roda'}.`;
}

/** Os agentes do painel (kind panel_agent) que são a versão gerenciada de um especialista (`distilla-gerenciada`, `spider-gerenciado`). */
export const gerenciadosDoEspecialista = (agentes: readonly AgenteDaFrota[], slug: string): AgenteDaFrota[] => agentes.filter((a) => a.tipo === 'panel_agent' && (a.slug === `${slug}-gerenciado` || a.slug === `${slug}-gerenciada`));

/** Camada do agente na frase do porquê. */
const ROTULO_DO_CORPO: Record<Lua['tipo'], string> = { estacao: 'Bot de tarefa', cruzador: 'Gerente', worker: 'Worker', fabrica: 'Indústria', lua: 'Agente' };
/** Quem vem primeiro em volta do corpo: gerentes, agentes, workers, indústrias (depois, o nome). */
const RANK_DO_CORPO: Record<Lua['tipo'], number> = { cruzador: 0, lua: 1, worker: 2, fabrica: 3, estacao: 4 };
/**
 * Segundos por volta, pelo peso do corpo (nunca pelo estado, que mudaria o giro no meio da tela): o drone é o mais ligeiro,
 * o gerente gira no passo normal, a indústria é mais pesada e a estação do bot de tarefa é a mais lenta. Em volta de uma
 * estação (órbita curta) o giro é um pouco mais rápido.
 */
const VOLTA_DO_CORPO: Record<Lua['tipo'], number> = { worker: 45, cruzador: 75, lua: 75, fabrica: 100, estacao: 130 };
const FATOR_EM_VOLTA_DE_ESTACAO = 0.55;

const porCamadaENome = (a: { tipo: Lua['tipo']; a: AgenteDaFrota }, b: { tipo: Lua['tipo']; a: AgenteDaFrota }) =>
  RANK_DO_CORPO[a.tipo] - RANK_DO_CORPO[b.tipo] || a.a.nome.localeCompare(b.a.nome, 'pt-BR');

/**
 * Os corpos em volta de um planeta, de um bot central, da sede ou de um especialista (`dono` é o nome dele). Cada bot de
 * tarefa vira uma estação, e os agentes que ele hospeda orbitam a própria estação (a estação orbita o corpo); os agentes
 * sem bot ali ficam como luas do corpo, mais perto dele. Cada agente fica junto de quem o comanda. A ordem em volta é a
 * da camada (gerentes, agentes, workers, indústrias) e do nome, e a primeira posição é sempre o alto: nada é sorteado.
 */
function luasDe(filhos: AgenteDaFrota[], raioBase: number, agora: number, dono: string): Lua[] {
  const estacoes = filhos.filter((f) => ehBot(f)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const slugsDasEstacoes = new Set(estacoes.map((e) => e.slug));
  const soltas = filhos
    .filter((f) => !ehBot(f) && !(f.pai && slugsDasEstacoes.has(f.pai.slug)))
    .map((a) => ({ a, ...corpoDoAgente(a, agora) }))
    .sort(porCamadaENome);
  const saida: Lua[] = [];
  soltas.forEach((s, i) =>
    saida.push({
      a: s.a,
      orbita: raioBase + 16 + (i % 2) * 12,
      angulo: -90 + (360 / soltas.length) * i,
      volta: VOLTA_DO_CORPO[s.tipo],
      tamanho: ehFabrica(s.a) ? 28 : ehGerente(s.a) ? 26 : 22,
      tipo: s.tipo,
      industria: s.industria,
      entregando: s.entregando,
      porque:
        s.a.tipo === 'panel_agent'
          ? porqueDoAgenteDoPainel(s.a, dono)
          : s.a.projeto
            ? `${ROTULO_DO_CORPO[s.tipo]} do projeto ${dono}: orbita ${dono} porque é onde ele trabalha.`
            : `${ROTULO_DO_CORPO[s.tipo]} sem projeto próprio: orbita ${dono}, a quem responde.`,
    }),
  );
  const raioDasEstacoes = raioBase + (soltas.length ? 52 : 34);
  estacoes.forEach((a, i) => {
    const hospedados = filhos
      .filter((f) => !ehBot(f) && f.pai?.slug === a.slug)
      .map((h) => ({ a: h, ...corpoDoAgente(h, agora) }))
      .sort(porCamadaENome);
    saida.push({
      a,
      orbita: raioDasEstacoes,
      angulo: -90 + (360 / estacoes.length) * i,
      volta: VOLTA_DO_CORPO.estacao,
      tamanho: 30,
      tipo: 'estacao',
      porque: `Bot de tarefa de ${dono}: a estação orbita ${dono} porque a tarefa é dele${a.pai ? `; quem a criou foi o ${a.pai.nome}` : ''}.`,
      luas: hospedados.map((h, j) => ({
        a: h.a,
        orbita: 26 + (j % 2) * 9,
        angulo: -90 + (360 / hospedados.length) * j,
        volta: Math.round(VOLTA_DO_CORPO[h.tipo] * FATOR_EM_VOLTA_DE_ESTACAO),
        tamanho: ehFabrica(h.a) ? 21 : ehGerente(h.a) ? 20 : 16,
        tipo: h.tipo,
        industria: h.industria,
        entregando: h.entregando,
        porque: `${ROTULO_DO_CORPO[h.tipo]} dentro da tarefa: orbita a estação ${a.nome} porque é ela quem manda nele.`,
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

// ---------------------------------------------------------------- direções em volta do sol (graus)
const GRAU = Math.PI / 180;
const norm = (g: number) => ((g % 360) + 360) % 360;
/** Distância entre duas direções, de 0 a 180. */
const distAng = (a: number, b: number) => {
  const d = Math.abs(norm(a) - norm(b));
  return Math.min(d, 360 - d);
};
/** A direção do meio de várias direções; null sem nenhuma. */
function mediaDasDirecoes(g: number[]): number | null {
  if (!g.length) return null;
  const sx = g.reduce((s, a) => s + Math.cos(a * GRAU), 0);
  const sy = g.reduce((s, a) => s + Math.sin(a * GRAU), 0);
  return Math.atan2(sy, sx) / GRAU;
}
/** Direção de um ponto em volta do sol, no espaço achatado de uma elipse (a mesma conta que o põe no desenho). */
const direcaoNoAnel = (geo: Geometria, anel: { rx: number; ry: number }, p: { x: number; y: number }): number =>
  Math.atan2((p.y - geo.cy) / anel.ry, (p.x - geo.cx) / anel.rx) / GRAU;

/** Onde fica a sede: o canto de baixo à direita, o mais longe de tudo (casa da Sintetica). */
function pontaDaSede(geo: Geometria): { x: number; y: number } {
  const p = geo.formato === 'retrato' ? { x: geo.largura - 96, y: geo.altura - 104 } : { x: geo.largura - 104, y: geo.altura - 96 };
  return { x: geo.cx + (p.x - geo.cx) * geo.espaco, y: geo.cy + (p.y - geo.cy) * geo.espaco };
}
/** Onde nasce o leque dos especialistas: o canto de cima à esquerda, o oposto da sede. */
function pontaDosEspecialistas(geo: Geometria): { x: number; y: number } {
  const p = geo.formato === 'retrato' ? { x: 70, y: 92 } : { x: 76, y: 70 };
  return { x: geo.cx + (p.x - geo.cx) * geo.espaco, y: geo.cy + (p.y - geo.cy) * geo.espaco };
}

/** Um canto da galáxia reservado (nenhum planeta de cliente cai ali): a direção do centro e a meia abertura, em graus. */
interface Zona {
  centro: number;
  meia: number;
}
/** Os cantos reservados: o da sede (e das estações dos projetos da Sintetica, que ficam no caminho dela até o sol) e o dos especialistas. */
function zonasReservadas(geo: Geometria, daSede: boolean, dosEspecialistas: boolean): Zona[] {
  const zonas: Zona[] = [];
  if (daSede) zonas.push({ centro: direcaoNoAnel(geo, geo.planetas, pontaDaSede(geo)), meia: 28 });
  if (dosEspecialistas) zonas.push({ centro: direcaoNoAnel(geo, geo.planetas, pontaDosEspecialistas(geo)), meia: 25 });
  return zonas.sort((a, b) => norm(a.centro) - norm(b.centro));
}

/**
 * As vagas dos planetas de clientes na órbita, em graus, espaçadas por igual ao longo do que sobra depois dos cantos
 * reservados (sem zona nenhuma, em volta inteira a partir de -68°). Crescentes, no sentido horário.
 */
export function vagasDoAnel(n: number, zonas: Zona[] = []): number[] {
  if (n <= 0) return [];
  if (!zonas.length) return Array.from({ length: n }, (_, k) => -90 + 22 + (k * 360) / n);
  // arcos livres no sentido horário: do fim de cada zona até o começo da seguinte
  const arcos = zonas.map((z, i) => {
    const prox = zonas[(i + 1) % zonas.length]!;
    const de = z.centro + z.meia;
    let ate = prox.centro - prox.meia;
    while (ate <= de) ate += 360;
    return { de, len: ate - de };
  });
  const total = arcos.reduce((s, a) => s + a.len, 0);
  return Array.from({ length: n }, (_, k) => {
    let t = ((k + 0.5) * total) / n;
    for (const a of arcos) {
      if (t <= a.len) return a.de + t;
      t -= a.len;
    }
    const ultimo = arcos[arcos.length - 1]!;
    return ultimo.de + ultimo.len;
  });
}

/** Um planeta pedindo vaga: de quem é comandado (direção), quando virou cliente e se há trabalho nele agora. */
export interface PretendenteAVaga {
  chave: string;
  nome: string;
  comTrabalho: boolean;
  /** direção de quem comanda o trabalho dele (média, se forem vários); null se ninguém o comanda */
  desejo: number | null;
  /** tarefas em aberto do cliente (a fila do Task Giver); null = a carteira não chegou */
  abertas: number | null;
}

/**
 * Quem fica em qual vaga. Os planetas com trabalho (anel de dentro) pegam, do que tem mais tarefa em aberto para o que
 * tem menos, a vaga livre mais perto da direção de quem os comanda; os sem trabalho (cinturão de fora) entram na fila a
 * partir da âncora (o Task Giver, que cria as tarefas), no sentido horário, também do que tem mais tarefa em aberto
 * para o que tem menos (sem esse dado, em ordem alfabética).
 */
export function distribuirVagas(ps: PretendenteAVaga[], vagas: number[], ancora: number): Map<string, number> {
  const livres = [...vagas];
  const saida = new Map<string, number>();
  const porFila = (a: PretendenteAVaga, b: PretendenteAVaga) =>
    (b.abertas ?? -1) - (a.abertas ?? -1) || a.nome.localeCompare(b.nome, 'pt-BR') || a.chave.localeCompare(b.chave);
  for (const p of ps.filter((x) => x.comTrabalho).sort(porFila)) {
    const alvo = p.desejo ?? ancora;
    let melhor = 0;
    livres.forEach((v, i) => {
      if (distAng(v, alvo) < distAng(livres[melhor]!, alvo)) melhor = i;
    });
    saida.set(p.chave, livres.splice(melhor, 1)[0]!);
  }
  const fila = [...livres].sort((a, b) => norm(a - ancora) - norm(b - ancora));
  ps.filter((x) => !x.comTrabalho)
    .sort(porFila)
    .forEach((p, i) => saida.set(p.chave, fila[i]!));
  return saida;
}

const lista = (nomes: string[]) => (nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}` : (nomes[0] ?? ''));

/** O porquê do lugar de um planeta de cliente: o anel (tem trabalho ou não) e o lado (quem o comanda, ou a fila). */
const fmt = (n: number) => n.toLocaleString('pt-BR');

/** Ordem fixa dos tipos em volta do núcleo, a partir do alto, no sentido horário. */
const ORDEM_DOS_TIPOS = ['admin', 'portal', 'app', 'site', 'api', 'agent', 'module', 'package', 'infra'];
/** Raio (fração do raio do planeta) de cada forma no terreno. */
const RAIO_DA_ESCALA = { regiao: 0.36, cidade: 0.2, complexo: 0.12, obra: 0.1 } as const;
/** A partir de quantos arquivos uma seção é cidade (abaixo, complexo de prédios). */
export const ARQUIVOS_DE_CIDADE = 150;

/**
 * As seções no chão do planeta (critério em POSICOES.md, "Seções dos projetos"). O chão gira com a superfície, então nada
 * depende do sol: o **núcleo** é a seção com mais arquivos (a maior parte do projeto vira a região do centro); as outras
 * com código formam o anel de dentro e as frentes ainda sem código (obras) o anel da borda, cada anel na ordem fixa dos
 * tipos (admin no alto, depois portal, app, site, API, agente, módulo) e espaçado por igual. A forma vem do tamanho:
 * região (núcleo), cidade (150 arquivos ou mais), complexo de prédios (menos) e obra (sem código). Nada sorteado.
 */
export function secoesNoPlaneta(chave: string, secoes: SecaoDoProjeto[], membros: AgenteDaFrota[], tamanho: number): SecaoNoPlaneta[] {
  const doProjeto = secoes.filter((s) => s.projeto === chave && s.estado !== 'archived');
  if (!doProjeto.length) return [];
  const R = tamanho / 2;
  const porTipo = (a: SecaoDoProjeto, b: SecaoDoProjeto) =>
    ORDEM_DOS_TIPOS.indexOf(a.tipo) - ORDEM_DOS_TIPOS.indexOf(b.tipo) || a.nome.localeCompare(b.nome, 'pt-BR');
  const comCodigo = doProjeto.filter((s) => s.estado !== 'planned');
  const obras = doProjeto.filter((s) => s.estado === 'planned').sort(porTipo);
  const nucleo =
    [...comCodigo].sort((a, b) => (b.arquivos ?? -1) - (a.arquivos ?? -1) || (b.commits ?? -1) - (a.commits ?? -1) || a.nome.localeCompare(b.nome, 'pt-BR'))[0] ??
    null;
  const dentro = comCodigo.filter((s) => s !== nucleo).sort(porTipo);
  const lista: SecaoNoPlaneta[] = [];
  const montar = (s: SecaoDoProjeto, escala: SecaoNoPlaneta['escala'], raioDoAnel: number, ang: number, onde: string) => {
    const agentes = membros.filter((m) => m.secaoDoProjeto?.slug === s.slug || m.execucao?.secao === s.slug);
    const forma =
      escala === 'regiao'
        ? 'região do núcleo'
        : escala === 'cidade'
          ? `cidade (${fmt(s.arquivos ?? 0)} arquivos, ${ARQUIVOS_DE_CIDADE} ou mais)`
          : escala === 'complexo'
            ? `complexo de prédios (${s.arquivos == null ? 'sem medida de arquivos' : `${fmt(s.arquivos)} arquivos, menos de ${ARQUIVOS_DE_CIDADE}`})`
            : 'obra demarcada (ainda sem código)';
    lista.push({
      s,
      corpo: `secoes/${chave}--${s.slug}`,
      x: Math.cos(ang * GRAU) * raioDoAnel * R,
      y: Math.sin(ang * GRAU) * raioDoAnel * R,
      tamanho: RAIO_DA_ESCALA[escala] * 2 * R,
      escala,
      ativo: s.agentesTrabalhando > 0 || agentes.some((m) => m.status === 'busy'),
      agentes: agentes.map((m) => m.slug),
      porque: `${onde} Forma: ${forma}. ${s.porque}`.trim(),
    });
  };
  if (nucleo) {
    montar(nucleo, 'regiao', 0, 0, `No núcleo do planeta: a seção com mais arquivos${nucleo.arquivos != null ? ` (${fmt(nucleo.arquivos)})` : ''}.`);
  }
  const anel = (grupo: SecaoDoProjeto[], raio: number, escalaDe: (s: SecaoDoProjeto) => SecaoNoPlaneta['escala'], onde: string) =>
    grupo.forEach((s, i) => montar(s, escalaDe(s), raio, -90 + (360 / grupo.length) * i, onde));
  anel(dentro, 0.62, (s) => ((s.arquivos ?? 0) >= ARQUIVOS_DE_CIDADE ? 'cidade' : 'complexo'), 'No anel de dentro, em volta do núcleo, na ordem fixa dos tipos (admin no alto, depois portal, app, site, API, agente, módulo).');
  anel(obras, 0.84, () => 'obra', 'No anel da borda: frente que ainda não tem código no repositório (vem do contexto do cliente), na ordem fixa dos tipos.');
  return lista;
}

function porqueDoPlaneta(nome: string, agentes: number, comandantes: string[], abertas: number | null, haDados: boolean, tg: string): string {
  const tarefas = abertas != null ? ` ${abertas === 1 ? 'Tem 1 tarefa em aberto' : `Tem ${abertas} tarefas em aberto`}.` : '';
  if (agentes === 0) {
    const fila = haDados
      ? `Na fila do cinturão a partir do ${tg}, que cria as tarefas: quem tem mais tarefas em aberto entra primeiro.`
      : `Na fila do cinturão a partir do ${tg}, em ordem alfabética (as tarefas em aberto não chegaram).`;
    return `${nome} ainda não tem agente trabalhando: fica no cinturão de fora, menor. ${fila}${tarefas}`;
  }
  const lado = comandantes.length ? `do lado do ${lista(comandantes)}, que ${comandantes.length > 1 ? 'comandam' : 'comanda'} o trabalho dele` : `junto do ${tg}, que cria as tarefas`;
  return `${agentes} ${agentes === 1 ? 'agente trabalha' : 'agentes trabalham'} em ${nome}: fica no anel de trabalho, ${lado}.${tarefas}`;
}

/** Monta os sistemas solares da frota. O primeiro sistema leva os centrais; os outros, só planetas. */
export function montarGalaxia(
  f: Frota,
  formato: Formato = 'paisagem',
  agora: number = Date.now(),
  fichas: FichaDeEspecialista[] = ESPECIALISTAS_PADRAO,
  contexto: ContextoDaGalaxia = {},
): Sistema[] {
  const geo = geometria(formato);
  const { cx, cy, kx, ky } = geo;
  const porSlug = new Map(f.agentes.map((a) => [a.slug, a]));
  const filhosDe = (slug: string) => f.agentes.filter((x) => x.pai?.slug === slug && x.tipo !== 'panel_agent');

  // planetas: um por projeto com bot de tarefa ou agente
  const grupos = new Map<string, { nome: string; membros: AgenteDaFrota[] }>();
  for (const a of f.agentes) {
    if (ehBot(a) && (ehCentral(a) || a.papel === 'legacy')) continue;
    if (a.tipo === 'panel_agent') continue;
    const pai = a.pai ? porSlug.get(a.pai.slug) : undefined;
    const projeto = a.projeto ?? pai?.projeto ?? null;
    if (!projeto) continue; // sem projeto: lua do bot central (abaixo) ou fica de fora
    // agente cujo pai é bot de tarefa do mesmo projeto vira lua do planeta (a estação já representa o bot)
    const g = grupos.get(projeto.slug) ?? { nome: projeto.nome, membros: [] };
    g.membros.push(a);
    grupos.set(projeto.slug, g);
  }
  const nomeDoProjeto = new Map(f.projetos.map((p) => [p.slug, p.nome]));
  const tipoDoProjeto = new Map(f.projetos.map((p) => [p.slug, p.tipo]));
  // todo projeto entra (os sem agente ainda ficam menores e apagados)
  for (const p of f.projetos) if (!grupos.has(p.slug)) grupos.set(p.slug, { nome: p.nome, membros: [] });
  const todasAsChaves = [...grupos.keys()];
  const nomeDe = (c: string) => nomeDoProjeto.get(c) ?? grupos.get(c)?.nome ?? c;
  const temSede = todasAsChaves.includes(SEDE) && f.projetos.some((p) => p.slug === SEDE);
  // os projetos dos especialistas saem das estações da sede: viram o cinturão dos especialistas
  const fichasVisiveis = fichas.filter((e) => e.status !== 'fora');
  const projetosDosEspecialistas = new Set(fichasVisiveis.map((e) => PROJETO_DO_ESPECIALISTA[e.slug]).filter((x): x is string => !!x));
  const daSintetica = todasAsChaves.filter((c) => c !== SEDE && !projetosDosEspecialistas.has(c) && ehDaSintetica(tipoDoProjeto.get(c))).sort((a, b) =>
    nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'),
  );
  // a ordem dos clientes: os com agente primeiro; depois quem tem mais tarefa em aberto (sem esse dado, o nome)
  const abertasDe = (c: string) => contexto.tarefasAbertas?.get(c) ?? null;
  const haDados = todasAsChaves.some((c) => abertasDe(c) != null);
  const chaves = todasAsChaves
    .filter((c) => !(temSede && c === SEDE) && !daSintetica.includes(c) && !projetosDosEspecialistas.has(c))
    .sort(
      (a, b) =>
        Number(grupos.get(b)!.membros.length > 0) - Number(grupos.get(a)!.membros.length > 0) ||
        (abertasDe(b) ?? -1) - (abertasDe(a) ?? -1) ||
        nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'),
    );

  // centrais e o Cobaia: estações de batalha em volta do sol, na ordem fixa dos papéis; o VEGA Retro (que atualiza o
  // painel) fica de frente para a sede e os outros seguem a ordem a partir dele
  const centrais = f.agentes.filter((a) => ehBot(a) && (ehCentral(a) || a.papel === 'legacy'));
  const ordem = ['machine', 'task_giver', 'vega_chat', 'vega_retro', 'legacy'];
  centrais.sort((a, b) => ordem.indexOf(a.papel ?? '') - ordem.indexOf(b.papel ?? ''));
  const passo = 360 / Math.max(centrais.length, 1);
  const iRetro = centrais.findIndex((c) => c.papel === 'vega_retro');
  const deFrenteParaASede = temSede && iRetro >= 0;
  const inicio = deFrenteParaASede ? direcaoNoAnel(geo, { rx: kx, ry: ky }, pontaDaSede(geo)) - iRetro * passo : -135;
  const comandos: Comando[] = centrais.map((a, i) => {
    const cobaia = a.papel === 'legacy';
    const angulo = inicio + i * passo;
    const ang = angulo * GRAU;
    const r = cobaia ? geo.aneis.cobaia : geo.aneis.central;
    const tamanho = cobaia ? 62 : 84;
    // filhos sem projeto ficam com o bot central; os com projeto vão para o planeta (e ganham a linha de comando)
    const filhos = filhosDe(a.slug);
    const semProjeto = filhos.filter((x) => !x.projeto);
    const destinos = [...new Set(filhos.map((x) => x.projeto?.slug).filter((x): x is string => !!x))].sort();
    const funcao = a.papel ? FUNCAO_DO_PAPEL[a.papel] : null;
    const lugar =
      a.papel === 'vega_retro' && deFrenteParaASede
        ? 'Fica de frente para a sede porque atualiza o painel, e a sede é o painel.'
        : a.papel === 'task_giver'
          ? 'Os planetas que ele comanda ficam do lado dele, e as linhas de comando saem daqui até eles; a fila dos clientes sem agente começa nele.'
          : a.papel === 'legacy'
            ? 'Fora da linha de comando: menor e mais afastado, só para testes.'
            : 'Anel dos diretores centrais, em ordem fixa por papel (Grok Machine, Task Giver, VEGA Chat, VEGA Retro; o Cobaia por último).';
    return {
      a,
      x: cx + r * kx * Math.cos(ang),
      y: cy + r * ky * Math.sin(ang),
      tamanho,
      cobaia,
      luas: luasDe(semProjeto, tamanho / 2 + 6, agora, a.nome),
      destinos,
      angulo,
      porque: [funcao ? `${funcao}.` : null, lugar].filter(Boolean).join(' '),
    };
  });
  // a fila de clientes sem trabalho sai do Task Giver (quem cria as tarefas); sem ele, do primeiro diretor; sem diretor, do alto
  const tg = comandos.find((c) => c.a.papel === 'task_giver') ?? comandos[0] ?? null;
  const nomeDoTg = tg?.a.nome ?? 'Task Giver';

  const sistemas: Sistema[] = [];
  let sedeDoSistema: Sede | null = null;
  for (let s = 0; s === 0 || s * PLANETAS_POR_SISTEMA < chaves.length; s++) {
    sedeDoSistema = null;
    const destes = chaves.slice(s * PLANETAS_POR_SISTEMA, (s + 1) * PLANETAS_POR_SISTEMA);
    const zonas = s === 0 ? zonasReservadas(geo, temSede || daSintetica.length > 0, fichasVisiveis.length > 0) : [];
    const comandantesDe = (c: string) => (s === 0 ? comandos.filter((k) => k.destinos.includes(c)) : []);
    const vagaDe = distribuirVagas(
      destes.map((chave) => ({
        chave,
        nome: nomeDe(chave),
        comTrabalho: grupos.get(chave)!.membros.length > 0,
        desejo: mediaDasDirecoes(comandantesDe(chave).map((k) => k.angulo)),
        abertas: abertasDe(chave),
      })),
      vagasDoAnel(destes.length, zonas),
      s === 0 && tg ? tg.angulo : -90,
    );
    const angDe = new Map<string, number>();
    const planetas: Planeta[] = destes.map((chave) => {
      const g = grupos.get(chave)!;
      const vazio = g.membros.length === 0;
      const angulo = vagaDe.get(chave)!;
      angDe.set(chave, angulo);
      const ang = angulo * GRAU;
      const anel = vazio ? geo.cinturao : geo.planetas;
      const tamanho = vazio ? 40 : Math.min(88, 56 + g.membros.length * 5);
      const nome = nomeDe(chave);
      const luas = luasDe(g.membros, tamanho / 2 + 4, agora, nome);
      const x = cx + anel.rx * Math.cos(ang);
      const y = cy + anel.ry * Math.sin(ang);
      return {
        chave,
        nome,
        x,
        y,
        tamanho,
        variacao: (hash(chave) % VARIACOES_DE_PLANETA) + 1,
        luas,
        ativo: g.membros.some((m) => m.status === 'busy'),
        vazio,
        fluxo: fluxoDoProjeto(g.membros, agora),
        peca: pecaDoPlaneta(chave, (hash(chave) % VARIACOES_DE_PLANETA) + 1),
        forma: 'planeta' as const,
        secoes: secoesNoPlaneta(chave, f.secoes ?? [], g.membros, tamanho),
        porque: porqueDoPlaneta(nome, g.membros.length, comandantesDe(chave).map((k) => k.a.nome), abertasDe(chave), haDados, nomeDoTg),
      };
    });
    // estações do Vega: duas, nos vãos entre os planetas (de preferência onde há tráfego agora); cada planeta com tráfego
    // recebe as naves da estação mais perto (sem tráfego, sem nave)
    const estacoes = estacoesDoVega(planetas, angDe, geo, zonas, s === 0 ? comandos : []);
    if (s === 0) {
      // os agentes do painel que não são a versão gerenciada de um especialista (Atlas, VEGA e Edwin gerenciados, o agente do Vega) moram na sede
      const doPainel = f.agentes.filter((a) => a.tipo === 'panel_agent' && !fichasVisiveis.some((e) => gerenciadosDoEspecialista(f.agentes, e.slug).includes(a)));
      const sede = temSede ? montarSede([...grupos.get(SEDE)!.membros, ...doPainel], nomeDoProjeto.get(SEDE) ?? 'Painel A2A', geo, agora) : null;
      if (sede) {
        planetas.push(...estacoesDaSintetica(daSintetica, grupos, nomeDoProjeto, tipoDoProjeto, sede, geo, agora));
        sede.destinos = planetas.filter((p) => !p.vazio && p.fluxo).map((p) => p.chave);
      } else {
        planetas.push(...estacoesDaSintetica(daSintetica, grupos, nomeDoProjeto, tipoDoProjeto, null, geo, agora));
      }
      sedeDoSistema = sede;
    }
    for (const p of planetas) {
      if (p.vazio || !p.fluxo || p.forma === 'estacao') continue;
      const perto = estacoes.reduce((m, e) => (Math.hypot(e.x - p.x, e.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? e : m), estacoes[0]!);
      perto.destinos.push(p.chave);
    }
    const especialistas = s === 0 ? cinturaoDosEspecialistas(fichasVisiveis, grupos, geo, agora, (slug) => gerenciadosDoEspecialista(f.agentes, slug)) : [];
    sistemas.push({ nome: s === 0 ? 'Sistema Sintetica' : `Sistema ${s + 1}`, geo, comandos: s === 0 ? comandos : [], estacoes, planetas, sede: sedeDoSistema, especialistas });
  }
  return sistemas;
}

/**
 * As duas estações de comando do Vega. Cada uma fica no vão entre dois planetas vizinhos (nunca em cima de um planeta, nem
 * nos cantos da sede e dos especialistas), de preferência onde há tráfego agora: é por onde saem as naves. Sem vão com
 * tráfego, ficam de reserva nos maiores vãos; sem planetas suficientes, nos maiores vãos entre os diretores centrais.
 */
function estacoesDoVega(planetas: Planeta[], angDe: Map<string, number>, geo: Geometria, zonas: Zona[], centrais: Comando[]): EstacaoDoVega[] {
  const { cx, cy, kx, ky } = geo;
  const ordenados = planetas.map((p) => ({ p, ang: angDe.get(p.chave)! })).sort((a, b) => norm(a.ang) - norm(b.ang));
  const vaos: { meio: number; span: number; trafego: number; porque: string }[] = [];
  if (ordenados.length >= 2) {
    ordenados.forEach((a, i) => {
      const b = ordenados[(i + 1) % ordenados.length]!;
      const span = norm(b.ang - a.ang) || 360;
      if (zonas.some((z) => norm(z.centro - a.ang) < span)) return; // o vão atravessa um canto reservado
      const comTrafego = [a.p, b.p].filter((x) => x.fluxo);
      vaos.push({
        meio: a.ang + span / 2,
        span,
        trafego: comTrafego.length,
        porque: comTrafego.length
          ? `Relé do Vega no vão entre ${a.p.nome} e ${b.p.nome}: há tráfego com ${lista(comTrafego.map((x) => x.nome))} agora, e é daqui que saem as naves.`
          : `Relé do Vega de reserva no vão entre ${a.p.nome} e ${b.p.nome}: sem tráfego agora, não sai nave.`,
      });
    });
  }
  vaos.sort((a, b) => b.trafego - a.trafego || b.span - a.span || norm(a.meio) - norm(b.meio));
  const escolhidos = vaos.slice(0, 2).map((v) => ({ ang: v.meio, porque: v.porque }));
  // faltando vão entre planetas: o maior vão entre os diretores centrais (ou, sem diretores, nos lados)
  if (escolhidos.length < 2) {
    const refs = (centrais.length ? centrais.map((c) => c.angulo) : [0, 180]).sort((a, b) => norm(a) - norm(b));
    const reserva = refs
      .map((a, i) => {
        const prox = i + 1 < refs.length ? refs[i + 1]! : refs[0]! + 360;
        return { meio: a + norm(prox - a) / 2, span: norm(prox - a) || 360 };
      })
      .sort((a, b) => b.span - a.span);
    for (const r of reserva) {
      if (escolhidos.length >= 2) break;
      if (escolhidos.every((e) => distAng(e.ang, r.meio) > 25)) escolhidos.push({ ang: r.meio, porque: 'Relé do Vega de reserva, no maior vão entre dois diretores centrais: sem planetas vizinhos para atender aqui.' });
    }
  }
  return escolhidos
    .sort((a, b) => norm(a.ang) - norm(b.ang))
    .map((e, i) => ({
      id: `vega-${i + 1}`,
      x: cx + geo.aneis.vega * kx * Math.cos(e.ang * GRAU),
      y: cy + geo.aneis.vega * ky * Math.sin(e.ang * GRAU),
      destinos: [],
      porque: e.porque,
    }));
}

/**
 * O cinturão dos especialistas no canto de cima à esquerda (o oposto da sede): fora da hierarquia, em leque a partir do
 * canto, cada um com a estação própria. Primeiro o Spider (a teia que liga todos), depois os homologados e, por fim, os
 * candidatos (tracejados no desenho); dentro de cada grupo, por nome.
 */
function cinturaoDosEspecialistas(
  fichas: FichaDeEspecialista[],
  grupos: Map<string, { nome: string; membros: AgenteDaFrota[] }>,
  geo: Geometria,
  agora: number,
  gerenciados: (slug: string) => AgenteDaFrota[] = () => [],
): Especialista[] {
  if (!fichas.length) return [];
  const ordenadas = [...fichas].sort(
    (a, b) =>
      Number(a.slug !== 'spider') - Number(b.slug !== 'spider') ||
      Number(a.status !== 'homologado') - Number(b.status !== 'homologado') ||
      a.nome.localeCompare(b.nome, 'pt-BR'),
  );
  const { x: ox, y: oy } = pontaDosEspecialistas(geo);
  const rumo = Math.atan2(geo.cy - oy, geo.cx - ox);
  const abertura = Math.min(2.1, 0.7 * (ordenadas.length - 1)); // leque aberto: os nomes (de tamanho fixo na tela) não podem se sobrepor
  return ordenadas.map((e, i) => {
    const projeto = PROJETO_DO_ESPECIALISTA[e.slug] ?? null;
    const membros = [...((projeto && grupos.get(projeto)?.membros) || []), ...gerenciados(e.slug)];
    const tamanho = e.slug === 'spider' ? 74 : e.status === 'homologado' ? Math.min(60, 48 + membros.length * 4) : 38;
    const ang = rumo + (ordenadas.length === 1 ? 0 : -abertura / 2 + (abertura * i) / (ordenadas.length - 1));
    // o Spider fica mais para dentro da galáxia (a teia sai dele), longe do aperto dos outros especialistas
    const d = e.slug === 'spider' ? 132 * folga(geo) : (34 + tamanho / 2 + (i % 2) * 52) * folga(geo) * 1.45;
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
      luas: luasDe(membros, tamanho / 2 + 4, agora, e.nome),
      ativo: membros.some((m) => m.status === 'busy'),
      porque: [
        'Especialista fora da hierarquia: fica no canto oposto ao da sede, ligado direto ao Vega, que é quem o chama.',
        e.slug === 'spider' ? 'Mais para dentro porque dele sai o fio até todos os corpos.' : e.status === 'homologado' ? 'Homologado.' : 'Ainda em homologação (tracejado).',
      ].join(' '),
    };
  });
}

/** A sede no canto de baixo à direita (longe dos planetas): os módulos de serviço perto e os agentes do painel em volta. */
function montarSede(membros: AgenteDaFrota[], nome: string, geo: Geometria, agora: number): Sede {
  const { x, y } = pontaDaSede(geo);
  // os agentes do painel orbitam perto da sede; as estações dos serviços reais ficam no anel de fora, com folga para a doca de cada uma
  const luas = luasDe(membros, SEDE_TAMANHO / 2 + 22, agora, nome);
  const orbitaDosServicos = Math.max(SEDE_TAMANHO / 2 + 40, alcanceDasOrbitas(luas)) + TAMANHO_DO_SERVICO / 2 + 34;
  return {
    chave: SEDE,
    nome,
    x,
    y,
    tamanho: SEDE_TAMANHO,
    luas,
    ativo: membros.some((m) => m.status === 'busy'),
    fluxo: fluxoDoProjeto(membros, agora),
    orbitaDosServicos,
    destinos: [],
    porque: `Casa da Sintetica (o próprio painel): fica no canto de baixo à direita, o mais longe dos clientes, com o VEGA Retro de frente. Os agentes do painel orbitam perto dela e, no anel de fora, as estações do que o painel usa de verdade (${lista(SERVICOS.map((sv) => sv.nome))}), cada uma com a doca de naves que leva o pedido e traz a resposta.`,
  };
}

/**
 * Os projetos da Sintetica como estações num arco entre a sede e o sol, depois das órbitas da sede: o de dentro de casa
 * (interno) junto da sede e o produto um pouco mais perto do sol; dentro de cada tipo, por nome.
 */
function estacoesDaSintetica(
  chaves: string[],
  grupos: Map<string, { nome: string; membros: AgenteDaFrota[] }>,
  nomeDoProjeto: Map<string, string>,
  tipoDoProjeto: Map<string, string | null>,
  sede: Sede | null,
  geo: Geometria,
  agora: number,
): Planeta[] {
  if (!chaves.length) return [];
  const { x: ox, y: oy } = sede ?? pontaDaSede(geo);
  const rumo = Math.atan2(geo.cy - oy, geo.cx - ox);
  const alcance = ((sede ? Math.max(sede.orbitaDosServicos, alcanceDasOrbitas(sede.luas)) : 40) + 46) * folga(geo);
  const abertura = Math.min(1.25, 0.5 * (chaves.length - 1));
  const produto = (c: string) => tipoDoProjeto.get(c) === 'product';
  const ordenadas = [...chaves].sort((a, b) => Number(produto(a)) - Number(produto(b)) || (nomeDoProjeto.get(a) ?? a).localeCompare(nomeDoProjeto.get(b) ?? b, 'pt-BR'));
  return ordenadas.map((chave, i) => {
    const g = grupos.get(chave)!;
    const vazio = g.membros.length === 0;
    const tamanho = vazio ? 44 : Math.min(64, 48 + g.membros.length * 4);
    const ang = rumo + (ordenadas.length === 1 ? 0 : -abertura / 2 + (abertura * i) / (ordenadas.length - 1));
    const d = alcance + tamanho / 2 + (produto(chave) ? 22 * folga(geo) : 0);
    const nome = nomeDoProjeto.get(chave) ?? g.nome;
    return {
      chave,
      nome,
      x: ox + d * Math.cos(ang),
      y: oy + d * Math.sin(ang),
      tamanho,
      variacao: 1,
      luas: luasDe(g.membros, tamanho / 2 + 4, agora, nome),
      ativo: g.membros.some((m) => m.status === 'busy'),
      vazio,
      fluxo: fluxoDoProjeto(g.membros, agora),
      peca: pecaDaEstacao(chave),
      forma: 'estacao' as const,
      porque: `Projeto da própria Sintetica (${produto(chave) ? 'produto' : 'interno'}), não de cliente: é estação, não planeta. Fica no caminho entre a sede e o Vega, ${produto(chave) ? 'um pouco mais perto do Vega que os internos' : 'junto da sede, de casa'}.`,
    };
  });
}

/** A caixa do mundo que cobre todos os corpos do sistema (com as órbitas e uma folga para os nomes): é o quadro inicial da câmera. */
export function caixaDoSistema(s: Sistema): { x0: number; y0: number; x1: number; y1: number } {
  const c = { x0: s.geo.cx - 100, y0: s.geo.cy - 100, x1: s.geo.cx + 100, y1: s.geo.cy + 100 };
  const cobre = (x: number, y: number, raio: number) => {
    c.x0 = Math.min(c.x0, x - raio);
    c.y0 = Math.min(c.y0, y - raio);
    c.x1 = Math.max(c.x1, x + raio);
    c.y1 = Math.max(c.y1, y + raio);
  };
  // + folga para o nome, que fica logo abaixo do corpo (ou acima, nos de cima)
  const raioDe = (tamanho: number, luas: Lua[]) => Math.max(tamanho / 2, alcanceDasOrbitas(luas)) + 44;
  for (const k of s.comandos) cobre(k.x, k.y, raioDe(k.tamanho, k.luas));
  for (const p of s.planetas) cobre(p.x, p.y, raioDe(p.tamanho, p.luas));
  for (const e of s.estacoes) cobre(e.x, e.y, 50);
  for (const e of s.especialistas) cobre(e.x, e.y, raioDe(e.tamanho, e.luas));
  if (s.sede) {
    cobre(s.sede.x, s.sede.y, Math.max(s.sede.orbitaDosServicos, alcanceDasOrbitas(s.sede.luas)) + 44);
    c.x1 = Math.max(c.x1, s.sede.x + 100); // o nome da sede é largo
  }
  return c;
}
