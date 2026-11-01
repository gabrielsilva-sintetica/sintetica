// O desenho do mapa do Spider (canvas 2D, luz aditiva). Tudo é desenhado em coordenadas de TELA: a geometria vem do mundo
// pela câmera, mas o texto tem tamanho fixo em pixels (12 a 15 px), então nada fica ilegível em zoom nenhum. O nível de
// detalhe sobe com o zoom: de longe, empresas e a frota; no meio, projetos e agentes; de perto, cada tarefa com o título.
import type { Camada } from '../../../lib/camadas';
import { COR_DA_CAMADA } from '../../../lib/camadas';
import type { Aranha, Faisca } from './aranhas';
import { caixaVisivel, dentro, paraTela, rampa, type Camera, type Ponto } from './camera';
import { COR_DA_TAREFA, estaAberta, type Alvo, type Cluster, type Mundo, type NoDoMapa, type StatusDeTarefa, type TarefaNoMapa } from './mundo';
import { curvaAmostrada, DURACAO_DO_RADIO, pontoNaRota, vagaNaEstacao } from './aranhas';
import { desenharTeiaVetorial } from './teia-vetorial';
import type { PecaDoNo } from './narrativa';

export interface Sprites {
  /** as peças da galáxia no núcleo de cada painel circular (sol, estação, cruzador, drone, estaleiro, fundição, satélite) */
  pecasNo: Partial<Record<PecaDoNo, HTMLImageElement>>;
  /** os planetas (e estações) dos projetos, pelo endereço da imagem: os mesmos da galáxia */
  planetas: Map<string, HTMLImageElement>;
  /** a joia neutra da tarefa (tingida pela situação) */
  joia: CanvasImageSource | null;
  estacao: HTMLImageElement | null;
  placaFrota: HTMLImageElement | null;
  placaEmpresa: HTMLImageElement | null;
  placaProjeto: HTMLImageElement | null;
  corpo: HTMLImageElement | null;
  nos: Partial<Record<Camada, HTMLImageElement>>;
}

export interface Camadas {
  empresas: boolean;
  projetos: boolean;
  tarefas: boolean;
  frota: boolean;
  aranhas: boolean;
  radio: boolean;
  estradas: boolean;
  /** nomes e textos sempre visíveis (desligado por padrão: o texto aparece só no foco) */
  nomes: boolean;
}

export interface Pulso {
  id: string;
  /** slugs dos corpos (ou das aranhas) que se falam */
  de: string;
  para: string | null;
  inicio: number;
  duracao: number;
  texto: string;
  cor: string;
}

export interface Vista {
  camera: Camera;
  w: number;
  h: number;
  /** segundos desde o começo */
  t: number;
  selecionado: Alvo | null;
  sobre: Alvo | null;
  /** o corpo mais perto do centro da tela quando o zoom está alto: ganha o painel e o rádio sem clique */
  proximo: Alvo | null;
  camadas: Camadas;
  status: ReadonlySet<StatusDeTarefa>;
  reduzir: boolean;
  /** por slug do agente: o que os logs e as tarefas dizem dele (para o núcleo de processos em zoom alto) */
  detalhes: ReadonlyMap<string, DetalheDoNo>;
  /** a peça da galáxia de cada nó (por id do nó) */
  pecaDoNo: ReadonlyMap<string, PecaDoNo>;
  /** o endereço do planeta de cada cluster (por id do cluster) */
  planetaDoCluster: ReadonlyMap<string, string>;
  /** obras em curso: a mudança real que mandou uma aranha a um corpo (`tarefa:<id>` ou `no:<id>`) */
  obras: ReadonlyMap<string, ObraEmCurso>;
}

export interface ObraEmCurso {
  t0: number;
  dur: number;
  /** cor (hex) antes e depois da mudança */
  de: string;
  para: string;
}

const hex2 = (h: string) => {
  const x = h.replace('#', '');
  const n = parseInt(x.length === 3 ? x.split('').map((c) => c + c).join('') : x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Mistura duas cores hex (k de 0 a 1). */
export function misturar(a: string, b: string, k: number): string {
  const [r1, g1, b1] = hex2(a);
  const [r2, g2, b2] = hex2(b);
  const q = Math.max(0, Math.min(1, k));
  const h = (v: number) => Math.round(v).toString(16).padStart(2, '0');
  return `#${h(r1! + (r2! - r1!) * q)}${h(g1! + (g2! - g1!) * q)}${h(b1! + (b2! - b1!) * q)}`;
}

/**
 * A joia da tarefa desenhada em código (neutra, para ser tingida): aro de titânio escovado com seis grampos, a trilha de
 * progresso gravada em segmentos e uma gema lapidada em oito facetas. Serve até a arte do Gemini existir e de reserva.
 */
export function criarJoiaEmCodigo(): HTMLCanvasElement {
  const o = document.createElement('canvas');
  o.width = 192;
  o.height = 192;
  const x = o.getContext('2d')!;
  const c = 96;
  const TAU = Math.PI * 2;
  // aro de titânio
  const aro = x.createRadialGradient(c - 24, c - 30, 8, c, c, 94);
  aro.addColorStop(0, '#f4f8ff');
  aro.addColorStop(0.45, '#a3b3ca');
  aro.addColorStop(1, '#2f3a4b');
  x.fillStyle = aro;
  x.beginPath();
  x.arc(c, c, 86, 0, TAU);
  x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.7)';
  x.lineWidth = 2;
  x.beginPath();
  x.arc(c, c, 85, 0, TAU);
  x.stroke();
  // seis grampos nos vértices
  x.fillStyle = '#dbe6f5';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    x.save();
    x.translate(c + Math.cos(a) * 86, c + Math.sin(a) * 86);
    x.rotate(a + Math.PI / 2);
    x.fillRect(-7, -9, 14, 14);
    x.fillStyle = '#6b7a91';
    x.fillRect(-3, -6, 6, 8);
    x.fillStyle = '#dbe6f5';
    x.restore();
  }
  // fundo escuro e a trilha de progresso (48 segmentos gravados)
  x.fillStyle = '#0a0f17';
  x.beginPath();
  x.arc(c, c, 70, 0, TAU);
  x.fill();
  x.lineCap = 'butt';
  x.lineWidth = 6;
  x.strokeStyle = 'rgba(214,226,242,0.5)';
  for (let i = 0; i < 48; i++) {
    const a0 = (i / 48) * TAU - Math.PI / 2 + 0.02;
    x.beginPath();
    x.arc(c, c, 61, a0, a0 + TAU / 48 - 0.05);
    x.stroke();
  }
  // a gema: octógono lapidado, oito facetas a partir da mesa
  const R = 40;
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * TAU + Math.PI / 8;
    return { x: c + Math.cos(a) * R, y: c + Math.sin(a) * R };
  });
  const mesa = pts.map((p) => ({ x: c + (p.x - c) * 0.46, y: c + (p.y - c) * 0.46 }));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const claro = 0.45 + 0.5 * Math.abs(Math.cos((i / 8) * TAU - 0.9));
    x.fillStyle = `rgba(255,255,255,${claro.toFixed(2)})`;
    x.beginPath();
    x.moveTo(pts[i]!.x, pts[i]!.y);
    x.lineTo(pts[j]!.x, pts[j]!.y);
    x.lineTo(mesa[j]!.x, mesa[j]!.y);
    x.lineTo(mesa[i]!.x, mesa[i]!.y);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.9)';
    x.lineWidth = 1;
    x.stroke();
  }
  const mesaG = x.createRadialGradient(c - 6, c - 8, 1, c, c, 20);
  mesaG.addColorStop(0, 'rgba(255,255,255,1)');
  mesaG.addColorStop(1, 'rgba(225,236,255,0.8)');
  x.fillStyle = mesaG;
  x.beginPath();
  mesa.forEach((p, i) => (i === 0 ? x.moveTo(p.x, p.y) : x.lineTo(p.x, p.y)));
  x.closePath();
  x.fill();
  // reflexo
  x.fillStyle = 'rgba(255,255,255,0.85)';
  x.beginPath();
  x.ellipse(c - 14, c - 18, 9, 4, -0.7, 0, TAU);
  x.fill();
  return o;
}

/** A joia da tarefa tingida pela cor da situação (guardada: um canvas por cor). */
const joias = new Map<string, HTMLCanvasElement>();
function joiaTingida(img: CanvasImageSource, cor: string): HTMLCanvasElement {
  const c = joias.get(cor);
  if (c) return c;
  const o = document.createElement('canvas');
  o.width = 192;
  o.height = 192;
  const x = o.getContext('2d')!;
  x.drawImage(img, 0, 0, 192, 192);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = hexA(cor, 0.62);
  x.fillRect(0, 0, 192, 192);
  joias.set(cor, o);
  return o;
}

export interface DetalheDoNo {
  eventos: number;
  erros: number;
  execucoes: number;
  mensagens: number;
  tarefas: StatusDeTarefa[];
}

const GELO = '234,243,255';
const FRIO = '150,196,255';
const DANGER = '248,113,113';
const FAMILIAS = { display: "'Archivo', system-ui, -apple-system, sans-serif", mono: "ui-monospace, 'JetBrains Mono', 'SFMono-Regular', Menlo, monospace" };
/** As famílias reais do site (o `next/font` dá nomes próprios): o componente lê do CSS e passa para cá. */
export function definirFontes(f: Partial<typeof FAMILIAS>) {
  Object.assign(FAMILIAS, f);
}
const FONTE = (px: number, peso = 600) => `${peso} ${px}px ${FAMILIAS.mono}`;
const DISPLAY = (px: number, peso = 800) => `${peso} ${px}px ${FAMILIAS.display}`;
const CORPO = (px: number, peso = 500) => `${peso} ${px}px ${FAMILIAS.display}`;
type Estilo = 'mono' | 'display' | 'corpo';
const letras = (ctx: CanvasRenderingContext2D, px: number) => {
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
};
const largura = (ctx: CanvasRenderingContext2D, v: string) => {
  (ctx as unknown as { fontStretch: string }).fontStretch = v;
};

export const hexA = (hex: string, a: number): string => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
};

const curto = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

interface Ocupacao {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Texto com contorno escuro e sem sobreposição: devolve false (e não desenha) se bateria noutro já posto. */
function rotulo(ctx: CanvasRenderingContext2D, ocupados: Ocupacao[], texto: string, x: number, y: number, px: number, cor: string, opts: { peso?: number; alinhar?: CanvasTextAlign; forcar?: boolean; estilo?: Estilo; espaco?: number; brilho?: string; filete?: boolean } = {}): boolean {
  const estilo = opts.estilo ?? 'mono';
  ctx.font = estilo === 'display' ? DISPLAY(px, opts.peso ?? 800) : estilo === 'corpo' ? CORPO(px, opts.peso ?? 500) : FONTE(px, opts.peso ?? 600);
  largura(ctx, estilo === 'display' ? 'semi-expanded' : 'normal');
  letras(ctx, (opts.espaco ?? 0) * px);
  const larg = ctx.measureText(texto).width;
  const alinhar = opts.alinhar ?? 'center';
  const x0 = alinhar === 'center' ? x - larg / 2 : alinhar === 'left' ? x : x - larg;
  const r = { x0: x0 - 4, y0: y - px - 1, x1: x0 + larg + 4, y1: y + 5 + (opts.filete ? 6 : 0) };
  if (!opts.forcar && ocupados.some((o) => r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0)) {
    letras(ctx, 0);
    largura(ctx, 'normal');
    return false;
  }
  ocupados.push(r);
  ctx.textAlign = alinhar === 'center' && opts.espaco ? 'left' : alinhar;
  const xx = alinhar === 'center' && opts.espaco ? x0 : x;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, px * 0.3);
  ctx.strokeStyle = 'rgba(3,5,10,0.94)';
  ctx.strokeText(texto, xx, y);
  if (opts.brilho) {
    ctx.shadowColor = opts.brilho;
    ctx.shadowBlur = px * 0.9;
  }
  ctx.fillStyle = cor;
  ctx.fillText(texto, xx, y);
  ctx.shadowBlur = 0;
  if (opts.filete) {
    // um filete de luz sob o nome, do tamanho do nome
    const g = ctx.createLinearGradient(x0, 0, x0 + larg, 0);
    g.addColorStop(0, 'rgba(150,196,255,0)');
    g.addColorStop(0.5, 'rgba(234,243,255,0.75)');
    g.addColorStop(1, 'rgba(150,196,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y + 5, larg, 1.4);
  }
  letras(ctx, 0);
  largura(ctx, 'normal');
  return true;
}

export function desenharMapa(ctx: CanvasRenderingContext2D, m: Mundo, aranhas: Iterable<Aranha>, faiscas: Faisca[], pulsos: Pulso[], sprites: Sprites, v: Vista, posicaoDoCorpo: (slug: string) => Ponto | null): { rotulos: number } {
  const { w, h, t, camera: cam } = v;
  const z = cam.zoom;
  const P = (x: number, y: number) => paraTela(cam, { x, y }, w, h);
  const vis = caixaVisivel(cam, w, h, 120);
  const ocupados: Ocupacao[] = [];
  const listaDeAranhas = [...aranhas];
  const foco = v.sobre ?? v.selecionado ?? v.proximo;
  const idDoFoco = foco?.id ?? null;

  ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  // fundo: a teia em VETOR (nítida em qualquer zoom), centrada no Sol, e a poeira estelar em código
  desenharTeiaVetorial(ctx, cam, w, h, t, v.reduzir);
  // a teia grande do fim do mapa: outra, mais discreta, centrada na estação do Spider
  desenharTeiaVetorial(ctx, cam, w, h, t, v.reduzir, { x: m.estacao.x, y: m.estacao.y }, 0.6);
  estrelas(ctx, w, h, cam, t, v.reduzir);

  // níveis de detalhe: constelações (longe) → empresas → projetos → agentes → tarefas → títulos → núcleos de processo → dossiê
  const nivelProjeto = rampa(z, 0.07, 0.17);
  const nivelNo = rampa(z, 0.12, 0.3);
  const nivelTarefa = rampa(z, 0.3, 0.65);
  const nivelTitulo = rampa(z, 1.1, 1.8);
  const nivelNucleo = rampa(z, 1.0, 1.7);
  const nivelDossie = rampa(z, 2.6, 3.8);

  // ---------- clusters (as placas, de longe para perto)
  ctx.globalCompositeOperation = 'lighter';
  const empresas = [...m.clusters.values()].filter((c) => c.tipo === 'empresa');
  const projetos = [...m.clusters.values()].filter((c) => c.tipo === 'projeto');
  const noFoco = (c: Cluster) => idDoFoco === c.id || (foco?.tipo === 'tarefa' && m.tarefas.get(foco.id)?.cluster === c.id) || (foco?.tipo === 'cluster' && m.clusters.get(foco.id)?.pai === c.id);
  if (v.camadas.empresas) {
    for (const c of empresas) {
      const p = P(c.x, c.y);
      const r = c.r * z;
      if (!dentro(vis, { x: c.x, y: c.y }, c.r)) continue;
      const placa = sprites.placaEmpresa;
      const alfa = (0.55 - 0.3 * nivelProjeto) * (noFoco(c) ? 1.5 : 1);
      if (placa) {
        ctx.globalAlpha = Math.min(1, alfa);
        ctx.drawImage(placa, p.x - r * 1.04, p.y - r * 1.04, r * 2.08, r * 2.08);
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${GELO},${0.18 + (noFoco(c) ? 0.25 : 0)})`;
      ctx.lineWidth = noFoco(c) ? 2 : 1.2;
      ctx.stroke();
      if (c.emAndamento > 0 && !v.reduzir) {
        // pulso de quem está trabalhando lá dentro
        const k = (t * 0.25) % 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * (0.92 + 0.12 * k), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(94,234,212,${0.22 * (1 - k)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }
  if (v.camadas.projetos) {
    for (const c of projetos) {
      if (!dentro(vis, { x: c.x, y: c.y }, c.r)) continue;
      const p = P(c.x, c.y);
      const r = c.r * z;
      const a = (0.2 + 0.7 * nivelProjeto) * (noFoco(c) ? 1.5 : 1);
      if (sprites.placaProjeto) {
        ctx.globalAlpha = Math.min(1, a * 0.75);
        ctx.drawImage(sprites.placaProjeto, p.x - r * 1.12, p.y - r * 1.12, r * 2.24, r * 2.24);
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = c.bloqueadas > 0 ? `rgba(${DANGER},${0.35 * nivelProjeto + 0.1})` : `rgba(174,185,202,${0.2 * nivelProjeto + 0.04})`;
      ctx.lineWidth = idDoFoco === c.id ? 2.4 : 1;
      ctx.stroke();
    }
  }
  // os planetas: o planeta de cada projeto (o MESMO da galáxia) que se dissolve nas tarefas dele quando o zoom se aproxima
  if (v.camadas.projetos || v.camadas.empresas) {
    ctx.globalCompositeOperation = 'source-over';
    for (const c of m.clusters.values()) {
      if (c.tipo === 'frota' || !dentro(vis, c, c.r)) continue;
      const url = v.planetaDoCluster.get(c.id);
      const img = url ? sprites.planetas.get(url) : null;
      if (!img) continue;
      const projeto = c.tipo === 'projeto';
      if (!projeto && c.filhos.length < 2) continue; // empresa de um projeto só: o planeta do projeto basta
      const alfa = projeto ? 0.96 * (1 - 0.93 * nivelTarefa) : 0.9 * (1 - nivelProjeto);
      if (alfa < 0.02) continue;
      const pc = P(c.x, c.y);
      const D = c.r * z * (projeto ? 1.45 : 1.1) * (1 + (v.reduzir ? 0 : 0.012 * Math.sin(t * 0.4 + c.x)));
      ctx.globalAlpha = alfa;
      ctx.drawImage(img, pc.x - D / 2, pc.y - D / 2, D, D);
    }
    ctx.globalAlpha = 1;
  }
  // a frota
  if (v.camadas.frota) {
    const f = m.clusters.get('frota');
    if (f) {
      const p = P(f.x, f.y);
      if (sprites.placaFrota) {
        const R = f.r * z * 1.04;
        ctx.globalAlpha = 0.62;
        ctx.drawImage(sprites.placaFrota, p.x - R, p.y - R, R * 2, R * 2);
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, f.r * z, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(p.x, p.y, f.r * z * 0.2, p.x, p.y, f.r * z);
      g.addColorStop(0, 'rgba(192,132,252,0.0)');
      g.addColorStop(1, 'rgba(192,132,252,0.10)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(192,132,252,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // ---------- a estação do Spider, no fim da teia: os fios de todas as empresas e da frota chegam nela
  desenharEstacao(ctx, m, P, z, t, sprites, v.reduzir, emFocoEstacao(v), vis);

  // ---------- estradas reais (agente → projeto) e fios da teia
  if (v.camadas.estradas) {
    for (const e of m.estradas) {
      const no = m.nos.get(e.agente);
      const cl = m.clusters.get(e.cluster);
      if (!no || !cl) continue;
      if (!dentro(vis, { x: (no.x + cl.x) / 2, y: (no.y + cl.y) / 2 }, Math.hypot(no.x - cl.x, no.y - cl.y) / 2 + 40)) continue;
      const ativo = !foco || idDoFoco === no.id || idDoFoco === cl.id || (foco.tipo === 'tarefa' && m.tarefas.get(foco.id)?.cluster === cl.id);
      const pts = curvaAmostrada({ x: no.x, y: no.y }, { x: cl.x, y: cl.y }, `${e.agente}:${e.cluster}`, 18);
      ctx.beginPath();
      pts.forEach((q, i) => {
        const s = P(q.x, q.y);
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      const base = e.emAndamento > 0 ? 0.5 : 0.2;
      ctx.strokeStyle = e.emAndamento > 0 ? `rgba(94,234,212,${base * (ativo ? 1 : 0.25)})` : `rgba(${FRIO},${base * (ativo ? 1 : 0.2)})`;
      ctx.lineWidth = Math.min(3.2, 0.9 + Math.sqrt(e.n) * 0.5);
      ctx.stroke();
      if (e.emAndamento > 0 && !v.reduzir && ativo) {
        for (let q = 0; q < 2; q++) {
          const fase = (t * 0.12 + q * 0.5 + (no.semente % 100) / 100) % 1;
          const s = P(...(Object.values(pontoNaRota(pts, fase * comprimento(pts))).slice(0, 2) as [number, number]));
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 8);
          g.addColorStop(0, 'rgba(190,255,248,0.9)');
          g.addColorStop(1, 'rgba(94,234,212,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  if (v.camadas.frota) {
    for (const e of m.elos) {
      const a = m.nos.get(e.de);
      const b = m.nos.get(e.para);
      if (!a || !b) continue;
      const ativo = !foco || idDoFoco === a.id || idDoFoco === b.id;
      const pts = curvaAmostrada({ x: a.x, y: a.y }, { x: b.x, y: b.y }, `${e.de}>${e.para}`, 14);
      ctx.beginPath();
      pts.forEach((q, i) => {
        const s = P(q.x, q.y);
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      const preso = a.saude === 'preso' || b.saude === 'preso';
      ctx.setLineDash(e.tipo === 'conversa' ? [2, 6] : []);
      ctx.strokeStyle = `rgba(${preso ? DANGER : e.tipo === 'comando' ? GELO : FRIO},${(e.tipo === 'cria' ? 0.2 : e.tipo === 'conversa' ? 0.38 : 0.5) * (ativo ? (foco ? 1.8 : 1) : 0.15)})`;
      ctx.lineWidth = Math.min(3.4, 1 + Math.log2(1 + e.n) * 0.4);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // ---------- as tarefas
  const todasTarefas = m.tarefas;
  // as tarefas brotam do planeta: o pó de luz de longe vira a joia de perto, abrindo do centro do projeto para o lugar de cada uma
  const emObra = new Set<string>();
  for (const a of listaDeAranhas) if (a.estado === 'trabalhando' && a.alvo) emObra.add(`${a.alvo.tipo}:${a.alvo.id}`);
  if (v.camadas.tarefas && z >= 0.07) {
    const e = 1 - Math.pow(1 - nivelTarefa, 3);
    for (const tf of todasTarefas.values()) {
      if (!v.status.has(tf.status)) continue;
      const hub = m.clusters.get(tf.cluster);
      const px = hub ? hub.x + (tf.x - hub.x) * (0.62 + 0.38 * e) : tf.x;
      const py = hub ? hub.y + (tf.y - hub.y) * (0.62 + 0.38 * e) : tf.y;
      if (!dentro(vis, { x: px, y: py }, 24)) continue;
      if (nivelTarefa > 0.02) desenharTarefa(ctx, tf, { x: px, y: py }, P, z, t, nivelTarefa, idDoFoco === tf.id, foco, m, sprites, v.obras.get(`tarefa:${tf.id}`), emObra.has(`tarefa:${tf.id}`), v.reduzir);
      if (nivelTarefa < 0.98) {
        const s0 = P(px, py);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = hexA(COR_DA_TAREFA[tf.status], (estaAberta(tf.status) ? 0.85 : 0.35) * (1 - nivelTarefa));
        ctx.fillRect(s0.x - 1, s0.y - 1, 2, 2);
      }
    }
  }

  // ---------- os agentes (joias)
  if (v.camadas.frota) {
    const ordem = [...m.nos.values()].sort((a, b) => a.prof - b.prof);
    for (const n of ordem) {
      if (!dentro(vis, n, n.rm * 4)) continue;
      desenharNo(ctx, n, P, z, t, sprites, idDoFoco === n.id, foco, m, v.detalhes.get(n.slug) ?? null, nivelNucleo, v.reduzir, v.pecaDoNo.get(n.id) ?? null, v.obras.get(`no:${n.id}`), emObra.has(`no:${n.id}`));
    }
  }

  // ---------- rádio (pulsos entre as aranhas/corpos)
  if (v.camadas.radio) {
    for (const pu of pulsos) {
      const a = posicaoDoCorpo(pu.de);
      const b = pu.para ? posicaoDoCorpo(pu.para) : null;
      const k = (t - pu.inicio) / pu.duracao;
      if (!a || k < 0 || k > 1 || (pu.para && !b)) continue;
      const focoSlug = (slug: string | null) => !!slug && (listaDeAranhas.some((x) => x.slug === slug && (emFocoAlvo(v, 'aranha', x.id) || emFocoAlvo(v, 'no', x.id))) || [...m.nos.values()].some((x) => x.slug === slug && emFocoAlvo(v, 'no', x.id)));
      desenharPulso(ctx, pu, a, b, k, P, z, ocupados, v.camadas.nomes || focoSlug(pu.de) || focoSlug(pu.para));
    }
  }

  // ---------- as aranhas
  ctx.globalCompositeOperation = 'source-over';
  if (v.camadas.aranhas) {
    const lista = [...listaDeAranhas].sort((a, b) => a.y - b.y);
    // os fios da tripulação do Spider: da estação até cada aranha de caso (desenhados antes, ficam por baixo)
    for (const a of lista) if (a.caso) fioDaEstacao(ctx, m, a, P, z, t, v.reduzir);
    for (const a of lista) {
      if (!dentro(vis, a, 160)) continue;
      if (a.estado === 'trabalhando' && a.obra && a.caso && a.acao !== 'soldar') acaoDaAranha(ctx, a, P, z, t, v.reduzir);
      else if (a.estado === 'trabalhando' && a.obra) feixeDeSolda(ctx, a, P, z, t, v.reduzir);
      desenharAranha(ctx, a, P, z, t, sprites, idDoFoco === a.id || (foco?.tipo === 'no' && a.casa === foco.id), v.reduzir);
    }
  }
  // faíscas
  ctx.globalCompositeOperation = 'lighter';
  for (const f of faiscas) {
    const s = P(f.x, f.y);
    ctx.fillStyle = `rgba(${f.cor},${Math.min(1, f.vida * 2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, Math.max(1.3, 1.7 * Math.min(2, z)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';

  // ---------- rótulos: por padrão NENHUM texto no mapa; só o que está em foco (mouse, clique ou aproximação) ganha nome e
  // números. Com a camada "Nomes" ligada, tudo ganha texto (com colisão resolvida).
  let rotulos = 0;
  const marca = (b: boolean) => (rotulos += b ? 1 : 0);
  const todos = v.camadas.nomes;
  const mesmo = (x: Alvo | null, tipo: Alvo['tipo'][], id: string) => !!x && tipo.includes(x.tipo) && x.id === id;
  const emFoco = (tipo: Alvo['tipo'][], id: string) => mesmo(v.sobre, tipo, id) || mesmo(v.selecionado, tipo, id) || mesmo(v.proximo, tipo, id);
  if (foco && foco.tipo !== 'aranha') {
    const p = pontoDoAlvo(m, foco);
    if (p) {
      const s = P(p.x, p.y);
      const c = foco.tipo === 'cluster' ? m.clusters.get(foco.id) : null;
      const empresaOuFrota = c && c.tipo !== 'projeto';
      marca(rotulo(ctx, ocupados, nomeDoAlvo(m, foco), s.x, s.y - (p.r * z + 16), empresaOuFrota ? 18 : 14.5, `rgba(${GELO},1)`, { forcar: true, estilo: foco.tipo === 'tarefa' ? 'corpo' : 'display', peso: foco.tipo === 'tarefa' ? 600 : 800, espaco: foco.tipo === 'tarefa' ? 0 : 0.16, brilho: 'rgba(150,196,255,0.7)', filete: foco.tipo !== 'tarefa' }));
      if (c) marca(rotulo(ctx, ocupados, `${c.tarefas} tarefas · ${c.abertas} abertas · ${c.emAndamento} em execução`, s.x, s.y - (p.r * z + 16) + 18, 11.5, c.bloqueadas ? `rgba(${DANGER},0.95)` : 'rgba(150,196,255,0.95)', { peso: 500, forcar: true }));
      if (foco.tipo === 'no') {
        const n = m.nos.get(foco.id);
        const det = n ? v.detalhes.get(n.slug) : undefined;
        if (n && det) {
          const abertas = det.tarefas.filter((x) => x !== 'done' && x !== 'canceled').length;
          marca(rotulo(ctx, ocupados, `${abertas} tarefas · ${det.eventos} eventos${det.erros ? ` (${det.erros} erros)` : ''} · ${det.execucoes} exec.`, s.x, s.y - (p.r * z + 16) + 18, 11.5, det.erros ? `rgba(${DANGER},0.95)` : 'rgba(150,196,255,0.95)', { peso: 500, forcar: true }));
        }
      }
    }
  }
  for (const a of listaDeAranhas) {
    if (!v.camadas.aranhas || !dentro(vis, a, 40)) continue;
    if (!todos && !emFoco(['aranha', 'no'], a.id)) continue;
    const s = P(a.x, a.y);
    const tam = tamanhoDaAranha(a, z);
    marca(rotulo(ctx, ocupados, a.mestre ? 'SPIDER' : a.nome.toUpperCase(), s.x, s.y + tam * 0.7 + 14, 12, a.saude === 'preso' ? `rgba(${DANGER},1)` : a.mestre ? 'rgba(234,243,255,1)' : 'rgba(210,222,238,0.97)', { estilo: 'display', peso: 700, espaco: 0.12, brilho: a.mestre ? 'rgba(234,243,255,0.8)' : undefined, forcar: emFoco(['aranha'], a.id) }));
    if (a.fazendo && (todos ? z >= 1.1 : true)) marca(rotulo(ctx, ocupados, curto(a.fazendo, 56), s.x, s.y + tam * 0.7 + 30, 11.5, 'rgba(170,188,210,0.97)', { estilo: 'corpo', peso: 500, forcar: emFoco(['aranha'], a.id) }));
  }
  if (todos) {
    if (v.camadas.frota)
      for (const n of m.nos.values()) {
        if (!dentro(vis, n, n.rm * 3)) continue;
        const importante = n.camada === 'sol' || n.camada === 'diretor';
        if (nivelNo < 0.05 || (!importante && z < 0.62)) continue;
        const s = P(n.x, n.y);
        marca(rotulo(ctx, ocupados, (n.camada === 'sol' ? 'VEGA' : curto(n.nome, 24)).toUpperCase(), s.x, s.y + n.rm * z * (z > 1 ? 3.6 : 2.1) + 14, importante ? 12.5 : 11.5, n.saude === 'preso' ? `rgba(${DANGER},1)` : `rgba(${GELO},0.96)`, { estilo: 'display', peso: 700, espaco: 0.1 }));
        const det = v.detalhes.get(n.slug);
        if (nivelDossie > 0.05 && det) {
          const abertas = det.tarefas.filter((x) => x !== 'done' && x !== 'canceled').length;
          marca(rotulo(ctx, ocupados, `${abertas} tarefas · ${det.eventos} eventos${det.erros ? ` (${det.erros} erros)` : ''} · ${det.execucoes} exec.`, s.x, s.y + n.rm * z * 3.6 + 30, 11, det.erros ? `rgba(${DANGER},0.95)` : 'rgba(150,196,255,0.92)', { peso: 500 }));
        }
      }
    if (v.camadas.projetos)
      for (const c of projetos) {
        if (!dentro(vis, c, c.r)) continue;
        const s = P(c.x, c.y);
        const r = c.r * z;
        if (nivelProjeto < 0.08 || r < 34) continue;
        const dono = c.pai ? m.clusters.get(c.pai) : null;
        if (dono && dono.filhos.length === 1 && dono.nome.toLowerCase() === c.nome.toLowerCase()) continue;
        marca(rotulo(ctx, ocupados, curto(c.nome, 28).toUpperCase(), s.x, s.y - r - 9, 12.5, 'rgba(214,226,242,0.98)', { estilo: 'display', peso: 700, espaco: 0.12 }));
      }
    if (v.camadas.empresas)
      for (const c of empresas) {
        if (!dentro(vis, c, c.r)) continue;
        const s = P(c.x, c.y);
        const r = c.r * z;
        if (r < 14) continue;
        const px = Math.max(12.5, Math.min(22, r * 0.14));
        marca(rotulo(ctx, ocupados, curto(c.nome.toUpperCase(), 30), s.x, s.y - r - 12, px, `rgba(${GELO},1)`, { estilo: 'display', peso: 800, espaco: 0.2, brilho: 'rgba(150,196,255,0.75)', filete: true }));
      }
    if (nivelTitulo > 0.02 && v.camadas.tarefas)
      for (const tf of todasTarefas.values()) {
        if (!v.status.has(tf.status) || !dentro(vis, tf, 10)) continue;
        const s = P(tf.x, tf.y);
        marca(rotulo(ctx, ocupados, curto(tf.titulo, 30), s.x + tf.r * z + 6, s.y + 4, 11, estaAberta(tf.status) ? 'rgba(220,232,248,0.96)' : 'rgba(130,146,168,0.9)', { alinhar: 'left', estilo: 'corpo', peso: 500 }));
      }
  }
  return { rotulos };
}

function emFocoEstacao(v: Vista) {
  return [v.sobre, v.selecionado, v.proximo].some((x) => x?.tipo === 'estacao');
}

/** A estação do Spider (a mesma peça da galáxia) com os fios que chegam de cada empresa e da frota, e pulsos de dados indo até ela. */
function desenharEstacao(ctx: CanvasRenderingContext2D, m: Mundo, P: (x: number, y: number) => Ponto, z: number, t: number, sprites: Sprites, reduzir: boolean, foco: boolean, vis: ReturnType<typeof caixaVisivel>) {
  const e = m.estacao;
  const p = P(e.x, e.y);
  const R = Math.max(10, e.r * z);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // fios: de cada empresa/frota até a estação (curvas), com pulsos de dados viajando para ela
  for (const c of m.clusters.values()) {
    if (c.pai !== null) continue;
    const a = { x: c.x, y: c.y };
    const meio = { x: (a.x + e.x) / 2, y: (a.y + e.y) / 2 };
    if (!dentro(vis, meio, Math.hypot(a.x - e.x, a.y - e.y) / 2 + 100)) continue;
    const pts = curvaAmostrada(a, { x: e.x, y: e.y + e.r * 0.9 }, `estacao:${c.id}`, 44);
    ctx.beginPath();
    pts.forEach((q, i) => {
      const s2 = P(q.x, q.y);
      if (i === 0) ctx.moveTo(s2.x, s2.y);
      else ctx.lineTo(s2.x, s2.y);
    });
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(150,196,255,${foco ? 0.16 : 0.07})`;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = `rgba(234,243,255,${foco ? 0.55 : 0.26})`;
    ctx.lineWidth = Math.min(2.6, 1 + z * 0.9);
    ctx.stroke();
    if (!reduzir) {
      const total = comprimento(pts);
      for (let q = 0; q < 2; q++) {
        const fase = (t * 0.045 + ((c.x * 7 + c.y * 3) % 100) / 100 + q * 0.5) % 1;
        const pos = pontoNaRota(pts, fase * total);
        const s2 = P(pos.x, pos.y);
        const g = ctx.createRadialGradient(s2.x, s2.y, 0, s2.x, s2.y, 9);
        g.addColorStop(0, 'rgba(234,243,255,0.9)');
        g.addColorStop(1, 'rgba(150,196,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s2.x, s2.y, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // órbitas em volta da estação: anéis tracejados que giram devagar e marcações
  const gira = reduzir ? 0 : t;
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(gira * (k % 2 ? -0.05 : 0.07) + k);
    ctx.setLineDash(k === 1 ? [3, 9] : [R * 0.18, R * 0.07]);
    ctx.strokeStyle = `rgba(${k === 1 ? '103,232,249' : '234,243,255'},${(foco ? 0.5 : 0.25) - k * 0.05})`;
    ctx.lineWidth = k === 0 ? 1.6 : 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, R * (1.12 + k * 0.2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // halo e a peça
  const halo = ctx.createRadialGradient(p.x, p.y, R * 0.3, p.x, p.y, R * 2.2);
  halo.addColorStop(0, `rgba(150,196,255,${foco ? 0.32 : 0.2})`);
  halo.addColorStop(1, 'rgba(150,196,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, R * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (sprites.estacao) {
    const lado = R * 2.5;
    ctx.drawImage(sprites.estacao, p.x - lado / 2, p.y - lado / 2, lado, lado);
  } else {
    ctx.fillStyle = 'rgba(190,205,225,0.9)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, R * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function comprimento(r: Ponto[]): number {
  let c = 0;
  for (let i = 1; i < r.length; i++) c += Math.hypot(r[i]!.x - r[i - 1]!.x, r[i]!.y - r[i - 1]!.y);
  return c;
}

function desenharTarefa(ctx: CanvasRenderingContext2D, tf: TarefaNoMapa, pos: Ponto, P: (x: number, y: number) => Ponto, z: number, t: number, nivel: number, selecionada: boolean, foco: Alvo | null, m: Mundo, sprites: Sprites, obra: ObraEmCurso | undefined, trabalhando: boolean, reduzir: boolean) {
  const s = P(pos.x, pos.y);
  const aberta = estaAberta(tf.status);
  const crescer = 0.55 + 0.45 * nivel;
  const r = Math.max(2.2, tf.r * z * crescer * (selecionada ? 1.5 : 1));
  // a obra em curso: a cor passa de `de` para `para` no fim da obra (a aranha acabou de soldar)
  const k = obra ? (t - obra.t0) / obra.dur : -1;
  const emObra = obra && k >= 0 && k <= 1;
  const cor = emObra ? misturar(obra!.de, obra!.para, (k - 0.55) / 0.3) : COR_DA_TAREFA[tf.status];
  const apagada = foco && !selecionada && !(foco.tipo === 'no' && m.nos.get(foco.id)?.slug === tf.responsavel) && !(foco.tipo === 'cluster' && foco.id === tf.cluster) ? 0.35 : 1;
  const a = nivel * apagada * (aberta ? 1 : 0.5);
  ctx.globalCompositeOperation = 'lighter';
  if (aberta && r > 3) {
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 3);
    g.addColorStop(0, hexA(cor, 0.4 * a));
    g.addColorStop(1, hexA(cor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (sprites.joia && r > 5.5) {
    // de perto a tarefa é uma joia num aro de titânio, tingida pela situação
    const lado = r * 3.1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a;
    ctx.drawImage(joiaTingida(sprites.joia, cor), s.x - lado / 2, s.y - lado / 2, lado, lado);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
  } else {
    ctx.fillStyle = hexA(cor, 0.95 * a);
    ctx.beginPath();
    ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 4) {
      ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  const raioDoAro = sprites.joia && r > 5.5 ? r * 1.38 : r + 3.5;
  if (tf.status === 'running' && r > 3.5) {
    ctx.strokeStyle = hexA(cor, 0.9 * a);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, raioDoAro, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.max(4, tf.progresso)) / 100);
    ctx.stroke();
    ctx.strokeStyle = hexA(cor, 0.3 * a * (0.5 + 0.5 * Math.sin(t * 3)));
    ctx.beginPath();
    ctx.arc(s.x, s.y, raioDoAro, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (tf.status === 'blocked' && r > 3.5) {
    ctx.strokeStyle = `rgba(${DANGER},${0.8 * a})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s.x - r * 0.7, s.y - r * 0.7);
    ctx.lineTo(s.x + r * 0.7, s.y + r * 0.7);
    ctx.moveTo(s.x + r * 0.7, s.y - r * 0.7);
    ctx.lineTo(s.x - r * 0.7, s.y + r * 0.7);
    ctx.stroke();
  }
  // a obra: um anel de construção que se monta em segmentos enquanto a aranha solda (mudança real ou tarefa em visita)
  if ((emObra || trabalhando) && r > 3) {
    const intensidade = emObra ? Math.sin(Math.PI * Math.min(1, Math.max(0, k))) : 0.55;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(reduzir ? 0 : t * 1.4);
    ctx.setLineDash([r * 0.7, r * 0.45]);
    ctx.lineWidth = Math.max(1.4, r * 0.18);
    ctx.strokeStyle = hexA(emObra ? obra!.para : cor, 0.85 * intensidade * Math.max(a, 0.5));
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // a linha até o responsável, quando a tarefa (ou o agente) está em foco
  if (foco && (selecionada || (foco.tipo === 'no' && m.nos.get(foco.id)?.slug === tf.responsavel)) && tf.responsavel) {
    const no = [...m.nos.values()].find((n) => n.slug === tf.responsavel);
    if (no) {
      const pts = curvaAmostrada({ x: no.x, y: no.y }, { x: pos.x, y: pos.y }, `${no.id}:${tf.id}`, 16);
      ctx.beginPath();
      pts.forEach((q, i) => {
        const p = P(q.x, q.y);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = hexA(cor, 0.5);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

function desenharNo(ctx: CanvasRenderingContext2D, n: NoDoMapa, P: (x: number, y: number) => Ponto, z: number, t: number, sprites: Sprites, selecionado: boolean, foco: Alvo | null, m: Mundo, det: DetalheDoNo | null, nivelNucleo: number, reduzir: boolean, pecaId: PecaDoNo | null, obra: ObraEmCurso | undefined, trabalhando: boolean) {
  const s = P(n.x, n.y);
  const pulso = 1 + 0.04 * Math.sin(t * 1.7 + n.semente);
  const r = n.rm * z * pulso * (selecionado ? 1.18 : 1);
  const vizinho = foco && foco.tipo === 'no' && m.elos.some((e) => (e.de === foco.id && e.para === n.id) || (e.para === foco.id && e.de === n.id));
  const a = foco && !selecionado && !vizinho && foco.tipo === 'no' ? 0.45 : 1;
  const rr = Math.max(r, 4.5);
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(s.x, s.y, rr * 0.4, s.x, s.y, rr * (n.camada === 'sol' ? 5 : 2.6));
  halo.addColorStop(0, hexA(n.cor, (n.camada === 'sol' ? 0.42 : 0.24) * a));
  halo.addColorStop(1, hexA(n.cor, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(s.x, s.y, rr * (n.camada === 'sol' ? 5 : 2.6), 0, Math.PI * 2);
  ctx.fill();
  const sprite = sprites.nos[n.camada];
  if (sprite) {
    const lado = rr * (n.camada === 'sol' ? 5.2 : 4.4);
    ctx.globalAlpha = a;
    ctx.drawImage(sprite, s.x - lado / 2, s.y - lado / 2, lado, lado);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = hexA(n.cor, 0.9 * a);
    ctx.beginPath();
    ctx.arc(s.x, s.y, rr * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // no núcleo do painel circular: a peça que a galáxia usa para este corpo (o Sol, a estação, o cruzador, o drone, o estaleiro...)
  const peca = pecaId ? sprites.pecasNo[pecaId] : null;
  if (peca) {
    const lado = rr * (n.camada === 'sol' ? 2.9 : 2.25);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a;
    ctx.drawImage(peca, s.x - lado / 2, s.y - lado / 2, lado, lado);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
  }
  // a obra: o anel muda de cor (preso vira firme, firme vira preso) enquanto a aranha solda
  const kObra = obra ? (t - obra.t0) / obra.dur : -1;
  if ((obra && kObra >= 0 && kObra <= 1) || trabalhando) {
    const inten = obra && kObra >= 0 && kObra <= 1 ? Math.sin(Math.PI * kObra) : 0.5;
    const corObra = obra && kObra >= 0 && kObra <= 1 ? misturar(obra.de, obra.para, (kObra - 0.55) / 0.3) : '#fcd34d';
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(reduzir ? 0 : -t * 1.1);
    ctx.setLineDash([rr * 0.5, rr * 0.3]);
    ctx.lineWidth = Math.max(1.6, rr * 0.07);
    ctx.strokeStyle = hexA(corObra, 0.9 * inten);
    ctx.beginPath();
    ctx.arc(0, 0, rr * 2.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (det && nivelNucleo > 0.02) nucleoDeProcessos(ctx, s, rr, det, n, t, nivelNucleo * a, reduzir);
  if (n.saude === 'preso') {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(t * 1.2);
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = `rgba(${DANGER},${0.55 + 0.4 * Math.sin(t * 5)})`;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (selecionado) {
    ctx.strokeStyle = `rgba(${GELO},0.9)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(s.x, s.y, rr * 2.3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * O núcleo de processos de um agente (de perto): três arcos com o que os logs dizem (eventos, execuções, mensagens, em
 * escala logarítmica; o trecho vermelho são os erros) e, em órbita, um satélite por tarefa aberta dele, na cor da situação.
 */
function nucleoDeProcessos(ctx: CanvasRenderingContext2D, s: Ponto, rr: number, det: DetalheDoNo, n: NoDoMapa, t: number, a: number, reduzir: boolean) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const arco = (raio: number, valor: number, cor: string, erro = 0) => {
    const f = Math.min(1, Math.log10(1 + valor) / 2.2);
    ctx.lineWidth = Math.max(2.2, rr * 0.07);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${GELO},${0.07 * a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, raio, 0, Math.PI * 2);
    ctx.stroke();
    if (f <= 0) return;
    ctx.strokeStyle = hexA(cor, 0.85 * a);
    ctx.beginPath();
    ctx.arc(s.x, s.y, raio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f);
    ctx.stroke();
    if (erro > 0) {
      const fe = Math.min(f, Math.max(0.03, f * (erro / Math.max(1, valor))));
      ctx.strokeStyle = `rgba(${DANGER},${0.95 * a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, raio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fe);
      ctx.stroke();
    }
  };
  arco(rr * 2.35, det.eventos, '#67e8f9', det.erros);
  arco(rr * 2.6, det.execucoes, '#c084fc');
  arco(rr * 2.85, det.mensagens, '#fcd34d');
  // satélites: uma tarefa aberta cada
  const abertas = det.tarefas.filter((x) => x !== 'done' && x !== 'canceled');
  const total = Math.min(abertas.length, 14);
  for (let i = 0; i < total; i++) {
    const ang = (i / total) * Math.PI * 2 + (reduzir ? 0 : t * 0.12);
    const R = rr * 3.35;
    const x = s.x + Math.cos(ang) * R;
    const y = s.y + Math.sin(ang) * R;
    const cor = COR_DA_TAREFA[abertas[i]!];
    const g = ctx.createRadialGradient(x, y, 0, x, y, 11);
    g.addColorStop(0, hexA(cor, 0.5 * a));
    g.addColorStop(1, hexA(cor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hexA(cor, 0.95 * a);
    ctx.beginPath();
    ctx.arc(x, y, abertas[i] === 'running' ? 4.6 : 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  void n;
  ctx.restore();
}

/** Tamanho da aranha em pixels de tela: cresce com o zoom e com a atividade, mas nunca some nem toma o mapa. */
export function tamanhoDaAranha(a: Aranha, z: number): number {
  // proporção do mundo: o corpo da aranha mede 30 unidades (a do Spider, 45), maior que uma tarefa (15) e menor que a joia de um agente; só o mínimo de 11 px, de longe, mantém ela visível
  return Math.max(11, Math.min(520, 30 * a.escala * z * (a.mestre ? 1.5 : 1)));
}

const RAIZES = [-0.135, -0.045, 0.045, 0.135];
const ANG_REPOUSO = [-52, -16, 20, 56];

/**
 * O fio de teia da estação do Spider até a aranha de um caso: vetor (nítido em qualquer zoom), com a barriga de quem pende
 * e, quando a varredura vê o caso de novo, um pulso de rádio que desce da estação até ela.
 */
function fioDaEstacao(ctx: CanvasRenderingContext2D, m: Mundo, a: Aranha, P: (x: number, y: number) => Ponto, z: number, t: number, reduzir: boolean) {
  const v0 = vagaNaEstacao(m, a.id);
  const d = Math.hypot(a.x - v0.x, a.y - v0.y);
  if (d < 2) return;
  const meio = { x: (v0.x + a.x) / 2, y: (v0.y + a.y) / 2 + d * 0.06 };
  const de = P(v0.x, v0.y);
  const c = P(meio.x, meio.y);
  const ate = P(a.x, a.y);
  const preso = a.caso?.gravidade === 'alerta';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = preso ? `rgba(${DANGER},0.16)` : 'rgba(174,185,202,0.14)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(de.x, de.y);
  ctx.quadraticCurveTo(c.x, c.y, ate.x, ate.y);
  ctx.stroke();
  // a segunda fibra da seda: a mesma curva com a barriga um pouco para o lado
  const comp = Math.hypot(ate.x - de.x, ate.y - de.y) || 1;
  const nx = -(ate.y - de.y) / comp;
  const ny = (ate.x - de.x) / comp;
  const folga = comp * 0.025;
  ctx.strokeStyle = preso ? `rgba(${DANGER},0.3)` : 'rgba(183,198,220,0.32)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(de.x, de.y);
  ctx.quadraticCurveTo(c.x + nx * folga, c.y + ny * folga, ate.x, ate.y);
  ctx.stroke();
  ctx.strokeStyle = preso ? `rgba(${DANGER},0.75)` : 'rgba(234,243,255,0.7)';
  ctx.lineWidth = Math.min(1.8, 0.7 + z * 0.5);
  ctx.beginPath();
  ctx.moveTo(de.x, de.y);
  ctx.quadraticCurveTo(c.x, c.y, ate.x, ate.y);
  ctx.stroke();
  // gotas de orvalho ao longo da seda e um brilho que corre
  const gotas = Math.max(2, Math.min(8, Math.round(comp / 46)));
  for (let i = 0; i < gotas; i++) {
    const k = (i + 1) / (gotas + 1);
    const u = 1 - k;
    ctx.fillStyle = 'rgba(220,238,255,0.8)';
    ctx.beginPath();
    ctx.arc(u * u * de.x + 2 * u * k * c.x + k * k * ate.x, u * u * de.y + 2 * u * k * c.y + k * k * ate.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!reduzir) {
    const k = (t * 0.35 + (a.fase % 6.28) / 6.28) % 1;
    const u = 1 - k;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(u * u * de.x + 2 * u * k * c.x + k * k * ate.x, u * u * de.y + 2 * u * k * c.y + k * k * ate.y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // rádio: o pulso desce pelo fio
  if (a.radio && !reduzir) {
    const k = 1 - a.radio / DURACAO_DO_RADIO;
    const u = 1 - k;
    const px = u * u * de.x + 2 * u * k * c.x + k * k * ate.x;
    const py = u * u * de.y + 2 * u * k * c.y + k * k * ate.y;
    const g = ctx.createRadialGradient(px, py, 0, px, py, 9);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(234,243,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * A ação reconhecível da aranha de caso no alvo (a solda usa o feixe de sempre):
 *  - inspecionar (aviso): dois anéis de varredura girando em volta do ponto, com a lente apontada;
 *  - tecer (info): uma espiral de teia que se monta em volta do ponto;
 *  - capturar (alerta): o erro (ponto vermelho) preso num casulo de fios que aperta e solta.
 */
function acaoDaAranha(ctx: CanvasRenderingContext2D, a: Aranha, P: (x: number, y: number) => Ponto, z: number, t: number, reduzir: boolean) {
  if (!a.obra) return;
  const o = P(a.obra.x, a.obra.y);
  const R = Math.max(10, tamanhoDaAranha(a, z) * 0.9);
  const tt = reduzir ? 0 : t;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  if (a.acao === 'inspecionar') {
    for (let i = 0; i < 2; i++) {
      const ang = tt * (1.4 - i * 0.6) + i * Math.PI;
      ctx.strokeStyle = `rgba(165,214,255,${0.7 - i * 0.25})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(o.x, o.y, R * (1 + i * 0.45), ang, ang + Math.PI * 1.2);
      ctx.stroke();
    }
    const s = P(a.x, a.y);
    ctx.strokeStyle = 'rgba(165,214,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(o.x, o.y);
    ctx.stroke();
  } else if (a.acao === 'tecer') {
    const voltas = 3.2;
    const feito = reduzir ? 1 : (tt * 0.25) % 1;
    ctx.strokeStyle = 'rgba(234,243,255,0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const n = Math.max(2, Math.round(80 * feito));
    for (let i = 0; i <= n; i++) {
      const k = i / 80;
      const ang = k * voltas * Math.PI * 2;
      const r = R * 1.5 * (1 - k * 0.8);
      const x = o.x + Math.cos(ang) * r;
      const y = o.y + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(o.x + Math.cos(ang) * R * 1.5, o.y + Math.sin(ang) * R * 1.5);
      ctx.stroke();
    }
  } else {
    const aperta = reduzir ? 0.8 : 0.75 + 0.2 * Math.sin(tt * 4);
    ctx.fillStyle = `rgba(${DANGER},0.95)`;
    ctx.beginPath();
    ctx.arc(o.x, o.y, Math.max(3, R * 0.28), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(234,243,255,0.75)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI + tt * 0.3;
      ctx.beginPath();
      ctx.ellipse(o.x, o.y, R * 0.75 * aperta, R * 0.32 * aperta, ang, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** O feixe de solda da aranha ao ponto da obra: filete que tremula, ponto de arco no fim e halo. */
function feixeDeSolda(ctx: CanvasRenderingContext2D, a: Aranha, P: (x: number, y: number) => Ponto, z: number, t: number, reduzir: boolean) {
  if (!a.obra) return;
  const F = tamanhoDaAranha(a, z) * 2.1;
  const cabeca = { x: a.x + Math.cos(a.ang) * (F * 0.34) / z, y: a.y + Math.sin(a.ang) * (F * 0.34) / z };
  const de = P(cabeca.x, cabeca.y);
  const para = P(a.obra.x, a.obra.y);
  const pisca = reduzir ? 1 : 0.65 + 0.35 * Math.sin(t * 38 + a.fase);
  const cor = a.mestre ? '255,207,112' : '190,255,248';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${cor},${0.18 * pisca})`;
  ctx.lineWidth = Math.max(5, F * 0.08);
  ctx.beginPath();
  ctx.moveTo(de.x, de.y);
  ctx.lineTo(para.x, para.y);
  ctx.stroke();
  ctx.strokeStyle = `rgba(${cor},${0.85 * pisca})`;
  ctx.lineWidth = Math.max(1.4, F * 0.025);
  ctx.beginPath();
  ctx.moveTo(de.x, de.y);
  const meio = { x: (de.x + para.x) / 2 + (reduzir ? 0 : Math.sin(t * 31) * 2.5), y: (de.y + para.y) / 2 + (reduzir ? 0 : Math.cos(t * 27) * 2.5) };
  ctx.quadraticCurveTo(meio.x, meio.y, para.x, para.y);
  ctx.stroke();
  const raio = Math.max(7, F * 0.16) * pisca;
  const g = ctx.createRadialGradient(para.x, para.y, 0, para.x, para.y, raio);
  g.addColorStop(0, `rgba(255,255,255,${0.95 * pisca})`);
  g.addColorStop(0.35, `rgba(${cor},${0.65 * pisca})`);
  g.addColorStop(1, `rgba(${cor},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(para.x, para.y, raio, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function desenharAranha(ctx: CanvasRenderingContext2D, a: Aranha, P: (x: number, y: number) => Ponto, z: number, t: number, sprites: Sprites, destaque: boolean, reduzir: boolean) {
  const s = P(a.x, a.y);
  const F = tamanhoDaAranha(a, z) * 2.1; // lado do "quadro" da aranha inteira
  const frente = a.ang + Math.PI / 2; // a arte olha para cima
  ctx.save();
  ctx.translate(s.x, s.y);
  // halo de cor da aranha (vermelho se presa)
  ctx.globalCompositeOperation = 'lighter';
  const cor = a.saude === 'preso' ? '#f87171' : a.saude === 'aviso' ? '#fcd34d' : a.cor;
  const g = ctx.createRadialGradient(0, 0, F * 0.05, 0, 0, F * 0.62);
  g.addColorStop(0, hexA(cor, a.mestre ? 0.35 : 0.26));
  g.addColorStop(1, hexA(cor, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, F * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.rotate(frente);

  const andando = a.estado === 'indo' || a.estado === 'voltando' || a.estado === 'ronda';
  const ritmo = reduzir ? 0 : andando ? 1 : a.estado === 'trabalhando' ? 0.35 : 0.08;
  const fase = reduzir ? 0 : a.fase;
  // pernas: 4 de cada lado, dois ossos cada, passo alternado (tetrápode)
  const L1 = F * 0.17;
  const L2 = F * 0.17;
  for (let lado = -1; lado <= 1; lado += 2) {
    for (let i = 0; i < 4; i++) {
      const grupo = (i + (lado === 1 ? 1 : 0)) % 2;
      const ph = fase + grupo * Math.PI;
      const passo = Math.sin(ph) * F * 0.05 * ritmo;
      const levanta = Math.max(0, Math.cos(ph)) * ritmo;
      const ang = (ANG_REPOUSO[i]! * Math.PI) / 180;
      const rx = lado * F * 0.085;
      const ry = RAIZES[i]! * F;
      const alcance = F * 0.3 + levanta * F * 0.025;
      const fx = rx + lado * Math.cos(ang) * alcance;
      const fy = ry + Math.sin(ang) * alcance - passo;
      // cotovelo por cinemática inversa de dois ossos, dobrando para fora
      const dx = fx - rx;
      const dy = fy - ry;
      const d = Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy));
      const base = Math.atan2(dy, dx);
      const aa = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
      // dois cotovelos possíveis; vale o que dobra para fora do corpo e um pouco para a frente
      const c1 = { x: rx + Math.cos(base + aa) * L1, y: ry + Math.sin(base + aa) * L1 };
      const c2 = { x: rx + Math.cos(base - aa) * L1, y: ry + Math.sin(base - aa) * L1 };
      const nota = (c: Ponto) => lado * c.x - c.y * 0.35;
      const { x: ex, y: ey } = nota(c1) >= nota(c2) ? c1 : c2;
      const pe = { x: rx + Math.cos(base) * d, y: ry + Math.sin(base) * d };
      const perna = (largura: number, estilo: string) => {
        ctx.strokeStyle = estilo;
        ctx.lineWidth = largura;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(ex, ey);
        ctx.lineTo(pe.x, pe.y);
        ctx.stroke();
      };
      const w0 = Math.max(2.4, F * 0.034);
      perna(w0 + 2.4, 'rgba(6,9,14,0.95)');
      perna(w0, 'rgba(120,134,156,1)');
      perna(w0 * 0.45, 'rgba(206,220,240,0.95)');
      // junta (cotovelo) e ponta com a cor da aranha
      ctx.fillStyle = 'rgba(210,224,242,1)';
      ctx.beginPath();
      ctx.arc(ex, ey, w0 * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexA(cor, 0.6 + 0.4 * levanta);
      ctx.beginPath();
      ctx.arc(pe.x, pe.y, w0 * 0.5 * (1 + levanta * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // o corpo: a arte do Gemini (a aranha inteira vista de cima, só o tronco), ou um corpo desenhado se não carregou
  const corpo = sprites.corpo;
  if (corpo) {
    const hC = F * 0.62;
    const wC = hC * (corpo.width / corpo.height);
    ctx.drawImage(corpo, -wC / 2, -F * 0.5 + F * 0.235 - 0, wC, hC);
  } else {
    ctx.fillStyle = 'rgba(150,164,186,1)';
    ctx.beginPath();
    ctx.ellipse(0, F * 0.1, F * 0.1, F * 0.2, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -F * 0.12, F * 0.07, F * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // o núcleo pulsa mais forte quanto mais ela trabalha
  ctx.globalCompositeOperation = 'lighter';
  const nucleo = 0.3 + 0.25 * Math.sin(t * (a.estado === 'trabalhando' ? 7 : 2.5) + a.fase);
  const gn = ctx.createRadialGradient(0, F * 0.0, 0, 0, F * 0.0, F * 0.1);
  gn.addColorStop(0, hexA(cor, 0.5 + nucleo));
  gn.addColorStop(1, hexA(cor, 0));
  ctx.fillStyle = gn;
  ctx.beginPath();
  ctx.arc(0, F * 0.0, F * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (destaque) {
    ctx.strokeStyle = `rgba(${GELO},0.9)`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(s.x, s.y, F * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function emFocoAlvo(v: Vista, tipo: Alvo['tipo'], id: string) {
  return [v.sobre, v.selecionado, v.proximo].some((x) => !!x && x.tipo === tipo && x.id === id);
}

function desenharPulso(ctx: CanvasRenderingContext2D, pu: Pulso, a: Ponto, b: Ponto | null, k: number, P: (x: number, y: number) => Ponto, z: number, ocupados: Ocupacao[], comTexto: boolean) {
  ctx.globalCompositeOperation = 'lighter';
  const A = P(a.x, a.y);
  const alfa = k < 0.1 ? k / 0.1 : k > 0.85 ? (1 - k) / 0.15 : 1;
  // anéis de rádio saindo da emissora
  for (let i = 0; i < 3; i++) {
    const q = (k * 3 + i / 3) % 1;
    ctx.strokeStyle = hexA(pu.cor, 0.5 * (1 - q) * alfa);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(A.x, A.y, 14 + q * 70, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (b) {
    const B = P(b.x, b.y);
    const pts = curvaAmostrada(a, b, `${pu.de}>${pu.para}`, 24);
    ctx.beginPath();
    pts.forEach((q, i) => {
      const s = P(q.x, q.y);
      if (i === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
    });
    ctx.setLineDash([3, 7]);
    ctx.lineDashOffset = -k * 80;
    ctx.strokeStyle = hexA(pu.cor, 0.55 * alfa);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    // o pacote de voz correndo de uma ponta à outra (ida e volta)
    const ida = k < 0.5 ? k * 2 : 2 - k * 2;
    const pos = pontoNaRota(pts, ida * comprimento(pts));
    const s = P(pos.x, pos.y);
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 14);
    g.addColorStop(0, hexA('#ffffff', 0.95 * alfa));
    g.addColorStop(0.4, hexA(pu.cor, 0.6 * alfa));
    g.addColorStop(1, hexA(pu.cor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexA(pu.cor, 0.5 * (1 - ((k * 3) % 1)) * alfa);
    ctx.beginPath();
    ctx.arc(B.x, B.y, 14 + ((k * 3) % 1) * 60, 0, Math.PI * 2);
    ctx.stroke();
  }
  // a fala em balão, no meio do caminho
  ctx.globalCompositeOperation = 'source-over';
  const meio = b ? { x: (A.x + P(b.x, b.y).x) / 2, y: (A.y + P(b.x, b.y).y) / 2 } : { x: A.x, y: A.y };
  if (comTexto && pu.texto && alfa > 0.4) {
    ctx.globalAlpha = Math.min(1, alfa * 1.4);
    const texto = curto(pu.texto, 70);
    ctx.font = FONTE(12, 500);
    const larg = ctx.measureText(texto).width + 20;
    const x = meio.x - larg / 2;
    const y = meio.y - 42;
    if (!ocupados.some((o) => x < o.x1 && x + larg > o.x0 && y < o.y1 && y + 26 > o.y0)) {
      ocupados.push({ x0: x, y0: y, x1: x + larg, y1: y + 26 });
      ctx.fillStyle = 'rgba(6,10,18,0.92)';
      ctx.strokeStyle = hexA(pu.cor, 0.7);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(x, y, larg, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(232,240,252,1)';
      ctx.textAlign = 'center';
      ctx.fillText(texto, meio.x, y + 17);
    }
    ctx.globalAlpha = 1;
  }
}

/** Poeira estelar em código (3 camadas com paralaxe), só para o espaço não ser um preto chapado. */
function estrelas(ctx: CanvasRenderingContext2D, w: number, h: number, cam: Camera, t: number, reduzir: boolean) {
  for (let camada = 0; camada < 3; camada++) {
    const par = 0.04 + camada * 0.05;
    const passo = 140 - camada * 28;
    const ox = (-cam.x * cam.zoom * par) % passo;
    const oy = (-cam.y * cam.zoom * par) % passo;
    for (let gx = -1; gx <= w / passo + 1; gx++) {
      for (let gy = -1; gy <= h / passo + 1; gy++) {
        const sx = gx * passo + ox;
        const sy = gy * passo + oy;
        const k = Math.imul(Math.floor(sx - ox) * 7349 + camada * 131 + 17, 2654435761) ^ Math.imul(Math.floor(sy - oy) * 9301 + 7, 2246822519);
        const r1 = ((k >>> 0) % 1000) / 1000;
        const r2 = (((k >>> 10) >>> 0) % 1000) / 1000;
        if (r1 > 0.55) continue;
        const x = sx + r2 * passo;
        const y = sy + ((r1 * 977) % 1) * passo;
        const tw = reduzir ? 0.7 : 0.55 + 0.45 * Math.sin(t * (0.6 + r2) + r1 * 20);
        ctx.fillStyle = `rgba(${GELO},${(0.1 + 0.3 * r2) * tw * (0.5 + camada * 0.25)})`;
        ctx.fillRect(x, y, 1 + (camada === 2 && r2 > 0.8 ? 1 : 0), 1 + (camada === 2 && r2 > 0.8 ? 1 : 0));
      }
    }
  }
}

export function pontoDoAlvo(m: Mundo, a: Alvo): { x: number; y: number; r: number } | null {
  if (a.tipo === 'aranha') return null;
  if (a.tipo === 'estacao') return { x: m.estacao.x, y: m.estacao.y, r: m.estacao.r * 1.25 };
  if (a.tipo === 'no') {
    const n = m.nos.get(a.id);
    return n ? { x: n.x, y: n.y, r: n.rm * 1.8 } : null;
  }
  if (a.tipo === 'tarefa') {
    const t = m.tarefas.get(a.id);
    return t ? { x: t.x, y: t.y, r: t.r + 6 } : null;
  }
  const c = m.clusters.get(a.id);
  return c ? { x: c.x, y: c.y, r: c.r } : null;
}

export function nomeDoAlvo(m: Mundo, a: Alvo): string {
  if (a.tipo === 'aranha') return '';
  if (a.tipo === 'estacao') return 'ESTAÇÃO DO SPIDER';
  if (a.tipo === 'no') return (m.nos.get(a.id)?.nome ?? '').toUpperCase();
  if (a.tipo === 'tarefa') return curto(m.tarefas.get(a.id)?.titulo ?? '', 60);
  return (m.clusters.get(a.id)?.nome ?? '').toUpperCase();
}

export { COR_DA_CAMADA };
