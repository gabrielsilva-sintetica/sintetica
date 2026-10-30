// Galáxia da frota (D1c): a disposição dos corpos, separada do desenho para ser testada.
// Sol no centro (o cérebro do painel); no anel interno, os bots centrais como estações de batalha (o Cobaia, bot de testes, menor);
// estações de comando do Vega entre o sol e os planetas, mandando naves; cada projeto é um planeta, com os bots de
// tarefa como estações espaciais e os agentes como luas em órbita. Quando houver muitos projetos, eles se dividem em
// sistemas solares (até PLANETAS_POR_SISTEMA cada), e a tela mostra um sistema por vez.
import { ehBot, ehCentral, type AgenteDaFrota, type Frota } from './frota-api';

export const LARGURA = 1000;
export const ALTURA = 720;
export const CX = LARGURA / 2;
export const CY = ALTURA / 2;
export const PLANETAS_POR_SISTEMA = 10;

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
  tipo: 'estacao' | 'lua';
}

export interface Comando {
  a: AgenteDaFrota;
  x: number;
  y: number;
  tamanho: number;
  /** o Cobaia (papel legacy): bot de testes da frota, estação menor e mais afastada */
  cobaia: boolean;
  luas: Lua[];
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
}

export interface EstacaoDoVega {
  id: string;
  x: number;
  y: number;
  /** planetas para onde as naves desta estação vão */
  destinos: string[];
}

export interface Sistema {
  nome: string;
  comandos: Comando[];
  estacoes: EstacaoDoVega[];
  planetas: Planeta[];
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

function luasDe(filhos: AgenteDaFrota[], raioBase: number): Lua[] {
  const estacoes = filhos.filter((f) => ehBot(f));
  const luas = filhos.filter((f) => !ehBot(f));
  const saida: Lua[] = [];
  estacoes.forEach((a, i) =>
    saida.push({ a, orbita: raioBase + 14, angulo: (360 / Math.max(estacoes.length, 1)) * i + (hash(a.slug) % 40), volta: 90 + (hash(a.slug) % 40), tamanho: 30, tipo: 'estacao' }),
  );
  luas.forEach((a, i) =>
    saida.push({
      a,
      orbita: raioBase + (estacoes.length ? 40 : 18) + (i % 2) * 14,
      angulo: (360 / Math.max(luas.length, 1)) * i + (hash(a.slug) % 30),
      volta: 50 + (hash(a.slug) % 50),
      tamanho: 22,
      tipo: 'lua',
    }),
  );
  return saida;
}

/** Monta os sistemas solares da frota. O primeiro sistema leva os centrais; os outros, só planetas. */
export function montarGalaxia(f: Frota): Sistema[] {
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
    // filhos sem projeto ficam com o bot central; os com projeto vão para o planeta
    const semProjeto = filhosDe(a.slug).filter((x) => !x.projeto);
    return { a, x: CX + r * Math.cos(ang), y: CY + r * Math.sin(ang) * 0.8, tamanho, cobaia, luas: luasDe(semProjeto, tamanho / 2 + 6) };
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
  // todo projeto é planeta (os sem agente ainda ficam menores e apagados); os com agentes vêm primeiro
  for (const p of f.projetos) if (!grupos.has(p.slug)) grupos.set(p.slug, { nome: p.nome, membros: [] });
  const chaves = [...grupos.keys()].sort(
    (a, b) =>
      Number(grupos.get(b)!.membros.length > 0) - Number(grupos.get(a)!.membros.length > 0) ||
      (nomeDoProjeto.get(a) ?? a).localeCompare(nomeDoProjeto.get(b) ?? b, 'pt-BR'),
  );

  const sistemas: Sistema[] = [];
  for (let s = 0; s === 0 || s * PLANETAS_POR_SISTEMA < chaves.length; s++) {
    const destes = chaves.slice(s * PLANETAS_POR_SISTEMA, (s + 1) * PLANETAS_POR_SISTEMA);
    const planetas: Planeta[] = destes.map((chave, i) => {
      const g = grupos.get(chave)!;
      const ang = (-90 + 22 + i * (360 / Math.max(destes.length, 1))) * (Math.PI / 180);
      const tamanho = g.membros.length ? Math.min(88, 56 + g.membros.length * 5) : 44;
      return {
        chave,
        nome: nomeDoProjeto.get(chave) ?? g.nome,
        x: CX + 395 * Math.cos(ang),
        y: CY + 285 * Math.sin(ang),
        tamanho,
        variacao: (hash(chave) % VARIACOES_DE_PLANETA) + 1,
        luas: luasDe(g.membros, tamanho / 2 + 4),
        ativo: g.membros.some((m) => m.status === 'busy'),
        vazio: g.membros.length === 0,
      };
    });
    // estações do Vega: duas, nos dois maiores vãos entre as estações de batalha (nada se sobrepõe); cada planeta com
    // agentes recebe naves da estação mais perto
    const angulos = comandos.length && s === 0 ? comandos.map((c) => Math.atan2((c.y - CY) / 0.8, c.x - CX)).sort((a, b) => a - b) : [0, Math.PI];
    const vaos = angulos.map((a, i) => {
      const prox = i + 1 < angulos.length ? angulos[i + 1]! : angulos[0]! + 2 * Math.PI;
      return { meio: (a + prox) / 2, tamanho: prox - a };
    });
    vaos.sort((a, b) => b.tamanho - a.tamanho);
    const posicoes = vaos.slice(0, 2).map((v) => ({ x: CX + 272 * Math.cos(v.meio), y: CY + 272 * Math.sin(v.meio) * 0.8 }));
    const estacoes: EstacaoDoVega[] = posicoes.map((pos, i) => ({ id: `vega-${i + 1}`, ...pos, destinos: [] }));
    for (const p of planetas) {
      if (p.vazio) continue;
      const perto = estacoes.reduce((m, e) => (Math.hypot(e.x - p.x, e.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? e : m), estacoes[0]!);
      perto.destinos.push(p.chave);
    }
    sistemas.push({ nome: s === 0 ? 'Sistema Sintetica' : `Sistema ${s + 1}`, comandos: s === 0 ? comandos : [], estacoes, planetas });
  }
  return sistemas;
}
