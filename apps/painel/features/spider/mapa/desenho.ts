// O desenho do mapa do Spider (canvas 2D, luz aditiva). Tudo é desenhado em coordenadas de TELA: a geometria vem do mundo
// pela câmera, mas o texto tem tamanho fixo em pixels (12 a 15 px), então nada fica ilegível em zoom nenhum. O nível de
// detalhe sobe com o zoom: de longe, empresas e a frota; no meio, projetos e agentes; de perto, cada tarefa com o título.
import type { Camada } from '../../../lib/camadas';
import { COR_DA_CAMADA } from '../../../lib/camadas';
import type { Aranha, Faisca } from './aranhas';
import { caixaVisivel, dentro, paraTela, rampa, type Camera, type Ponto } from './camera';
import { COR_DA_TAREFA, estaAberta, type Alvo, type Cluster, type Mundo, type NoDoMapa, type StatusDeTarefa, type TarefaNoMapa } from './mundo';
import { curvaAmostrada, pontoNaRota } from './aranhas';

export interface Sprites {
  fundo: HTMLImageElement | null;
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
  camadas: Camadas;
  status: ReadonlySet<StatusDeTarefa>;
  reduzir: boolean;
}

const GELO = '234,243,255';
const FRIO = '150,196,255';
const DANGER = '248,113,113';
const FONTE = (px: number, peso = 600) => `${peso} ${px}px ui-monospace, 'JetBrains Mono', 'SFMono-Regular', Menlo, monospace`;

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
function rotulo(ctx: CanvasRenderingContext2D, ocupados: Ocupacao[], texto: string, x: number, y: number, px: number, cor: string, opts: { peso?: number; alinhar?: CanvasTextAlign; forcar?: boolean } = {}): boolean {
  ctx.font = FONTE(px, opts.peso ?? 600);
  const larg = ctx.measureText(texto).width;
  const alinhar = opts.alinhar ?? 'center';
  const x0 = alinhar === 'center' ? x - larg / 2 : alinhar === 'left' ? x : x - larg;
  const r = { x0: x0 - 3, y0: y - px, x1: x0 + larg + 3, y1: y + 4 };
  if (!opts.forcar && ocupados.some((o) => r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0)) return false;
  ocupados.push(r);
  ctx.textAlign = alinhar;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(3,5,10,0.92)';
  ctx.strokeText(texto, x, y);
  ctx.fillStyle = cor;
  ctx.fillText(texto, x, y);
  return true;
}

export function desenharMapa(ctx: CanvasRenderingContext2D, m: Mundo, aranhas: Iterable<Aranha>, faiscas: Faisca[], pulsos: Pulso[], sprites: Sprites, v: Vista, posicaoDoCorpo: (slug: string) => Ponto | null): { rotulos: number } {
  const { w, h, t, camera: cam } = v;
  const z = cam.zoom;
  const P = (x: number, y: number) => paraTela(cam, { x, y }, w, h);
  const vis = caixaVisivel(cam, w, h, 120);
  const ocupados: Ocupacao[] = [];
  const foco = v.selecionado ?? v.sobre;
  const idDoFoco = foco?.id ?? null;

  ctx.setTransform(ctx.canvas.width / w, 0, 0, ctx.canvas.height / h, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  // fundo: a teia gigante do Gemini, que acompanha o mundo (paralaxe leve), e a poeira estelar em código
  if (sprites.fundo) {
    const lado = 7200 * z * 0.5 + 2400;
    const o = P(0, 0);
    const px = o.x * 0.9 + w * 0.05;
    const py = o.y * 0.9 + h * 0.05;
    const ar = sprites.fundo.width / sprites.fundo.height;
    ctx.globalAlpha = 0.5;
    ctx.drawImage(sprites.fundo, px - (lado * ar) / 2, py - lado / 2, lado * ar, lado);
    ctx.globalAlpha = 1;
  }
  estrelas(ctx, w, h, cam, t, v.reduzir);

  const nivelEmpresa = rampa(z, 0.05, 0.12);
  const nivelProjeto = rampa(z, 0.14, 0.34);
  const nivelNo = rampa(z, 0.22, 0.5);
  const nivelTarefa = rampa(z, 0.55, 1.1);
  const nivelTitulo = rampa(z, 1.7, 2.6);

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
  // a frota
  if (v.camadas.frota) {
    const f = m.clusters.get('frota');
    if (f) {
      const p = P(f.x, f.y);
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
  if (v.camadas.tarefas && nivelTarefa > 0.02) {
    for (const tf of todasTarefas.values()) {
      if (!v.status.has(tf.status)) continue;
      if (!dentro(vis, tf, 20)) continue;
      desenharTarefa(ctx, tf, P, z, t, nivelTarefa, idDoFoco === tf.id, foco, m);
    }
  } else if (v.camadas.tarefas && z >= 0.1) {
    // de longe: um pó de luz por tarefa (a contagem de cada projeto salta aos olhos)
    for (const tf of todasTarefas.values()) {
      if (!v.status.has(tf.status) || !dentro(vis, tf, 6)) continue;
      const s = P(tf.x, tf.y);
      ctx.fillStyle = hexA(COR_DA_TAREFA[tf.status], estaAberta(tf.status) ? 0.85 : 0.35);
      ctx.fillRect(s.x - 1, s.y - 1, 2, 2);
    }
  }

  // ---------- os agentes (joias)
  if (v.camadas.frota) {
    const ordem = [...m.nos.values()].sort((a, b) => a.prof - b.prof);
    for (const n of ordem) {
      if (!dentro(vis, n, n.rm * 4)) continue;
      desenharNo(ctx, n, P, z, t, sprites, idDoFoco === n.id, foco, m);
    }
  }

  // ---------- rádio (pulsos entre as aranhas/corpos)
  if (v.camadas.radio) {
    for (const pu of pulsos) {
      const a = posicaoDoCorpo(pu.de);
      const b = pu.para ? posicaoDoCorpo(pu.para) : null;
      const k = (t - pu.inicio) / pu.duracao;
      if (!a || k < 0 || k > 1 || (pu.para && !b)) continue;
      desenharPulso(ctx, pu, a, b, k, P, z, ocupados);
    }
  }

  // ---------- as aranhas
  ctx.globalCompositeOperation = 'source-over';
  if (v.camadas.aranhas) {
    const lista = [...aranhas].sort((a, b) => a.y - b.y);
    for (const a of lista) {
      if (!dentro(vis, a, 160)) continue;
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

  // ---------- rótulos (por último, com prioridade; o que bateria é cortado)
  let rotulos = 0;
  const marca = (b: boolean) => (rotulos += b ? 1 : 0);
  // o foco primeiro
  if (foco) {
    const p = pontoDoAlvo(m, foco);
    if (p) {
      const s = P(p.x, p.y);
      marca(rotulo(ctx, ocupados, nomeDoAlvo(m, foco), s.x, s.y - (p.r * z + 14), 14, `rgba(${GELO},1)`, { forcar: true }));
    }
  }
  for (const a of aranhas) {
    if (!v.camadas.aranhas || (!a.mestre && z < 0.5) || !dentro(vis, a, 40)) continue;
    const s = P(a.x, a.y);
    const tam = tamanhoDaAranha(a, z);
    marca(rotulo(ctx, ocupados, a.mestre ? 'SPIDER' : a.nome.toUpperCase(), s.x, s.y + tam * 0.7 + 14, 11, a.saude === 'preso' ? `rgba(${DANGER},1)` : a.mestre ? 'rgba(234,243,255,1)' : 'rgba(210,222,238,0.95)'));
    if (z >= 1.1 && a.fazendo) marca(rotulo(ctx, ocupados, curto(a.fazendo, 54), s.x, s.y + tam * 0.7 + 28, 11, 'rgba(160,178,200,0.95)', { peso: 500 }));
  }
  if (v.camadas.frota)
    for (const n of m.nos.values()) {
      if (!dentro(vis, n, n.rm * 3)) continue;
      const importante = n.camada === 'sol' || n.camada === 'diretor';
      if (nivelNo < 0.05 || (!importante && z < 0.62)) continue;
      const s = P(n.x, n.y);
      marca(rotulo(ctx, ocupados, (n.camada === 'sol' ? 'VEGA' : curto(n.nome, 24)).toUpperCase(), s.x, s.y + n.rm * z * 2.1 + 14, importante ? 12 : 11, n.saude === 'preso' ? `rgba(${DANGER},1)` : `rgba(${GELO},0.95)`));
    }
  if (v.camadas.projetos)
    for (const c of projetos) {
      if (!dentro(vis, c, c.r)) continue;
      const s = P(c.x, c.y);
      const r = c.r * z;
      if (nivelProjeto < 0.08 || r < 34) continue;
      const dono = c.pai ? m.clusters.get(c.pai) : null;
      if (dono && dono.filhos.length === 1 && dono.nome.toLowerCase() === c.nome.toLowerCase()) continue; // empresa de um projeto só com o mesmo nome: o nome da empresa basta
      marca(rotulo(ctx, ocupados, curto(c.nome, 28), s.x, s.y - r - 8, 12, 'rgba(210,222,238,0.97)'));
      if (r > 70) marca(rotulo(ctx, ocupados, `${c.abertas} abertas · ${c.emAndamento} em execução`, s.x, s.y - r + 8, 11, c.bloqueadas ? `rgba(${DANGER},0.95)` : 'rgba(150,196,255,0.9)', { peso: 500 }));
    }
  if (v.camadas.empresas)
    for (const c of empresas) {
      if (!dentro(vis, c, c.r)) continue;
      const s = P(c.x, c.y);
      const r = c.r * z;
      if (r < 14) continue;
      const px = Math.max(12, Math.min(20, r * 0.16));
      marca(rotulo(ctx, ocupados, curto(c.nome.toUpperCase(), 30), s.x, s.y - r - 10, px, `rgba(${GELO},1)`, { peso: 700, forcar: true }));
      if (r > 30) marca(rotulo(ctx, ocupados, `${c.tarefas} tarefas · ${c.abertas} abertas`, s.x, s.y - r + 6, 11, 'rgba(150,196,255,0.92)', { peso: 500 }));
    }
  if (nivelTitulo > 0.02 && v.camadas.tarefas)
    for (const tf of todasTarefas.values()) {
      if (!v.status.has(tf.status) || !dentro(vis, tf, 10)) continue;
      const s = P(tf.x, tf.y);
      marca(rotulo(ctx, ocupados, curto(tf.titulo, 30), s.x + tf.r * z + 6, s.y + 4, 11, estaAberta(tf.status) ? 'rgba(220,232,248,0.96)' : 'rgba(130,146,168,0.9)', { alinhar: 'left', peso: 500 }));
    }
  if (v.camadas.frota)
    for (const f of [m.clusters.get('frota')]) {
      if (!f) continue;
      const s = P(f.x, f.y);
      if (f.r * z > 40) marca(rotulo(ctx, ocupados, 'FROTA DE AGENTES', s.x, s.y - f.r * z - 8, 13, 'rgba(216,180,254,0.95)', { peso: 700, forcar: true }));
    }
  return { rotulos };
}

function comprimento(r: Ponto[]): number {
  let c = 0;
  for (let i = 1; i < r.length; i++) c += Math.hypot(r[i]!.x - r[i - 1]!.x, r[i]!.y - r[i - 1]!.y);
  return c;
}

function desenharTarefa(ctx: CanvasRenderingContext2D, tf: TarefaNoMapa, P: (x: number, y: number) => Ponto, z: number, t: number, nivel: number, selecionada: boolean, foco: Alvo | null, m: Mundo) {
  const s = P(tf.x, tf.y);
  const aberta = estaAberta(tf.status);
  const r = Math.max(2.2, tf.r * z * (selecionada ? 1.5 : 1));
  const cor = COR_DA_TAREFA[tf.status];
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
  ctx.fillStyle = hexA(cor, 0.95 * a);
  ctx.beginPath();
  ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
  ctx.fill();
  if (r > 4) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (tf.status === 'running' && r > 3.5) {
    ctx.strokeStyle = hexA(cor, 0.9 * a);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r + 3.5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.max(4, tf.progresso)) / 100);
    ctx.stroke();
    ctx.strokeStyle = hexA(cor, 0.3 * a * (0.5 + 0.5 * Math.sin(t * 3)));
    ctx.beginPath();
    ctx.arc(s.x, s.y, r + 3.5, 0, Math.PI * 2);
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
  // a linha até o responsável, quando a tarefa (ou o agente) está em foco
  if (foco && (selecionada || (foco.tipo === 'no' && m.nos.get(foco.id)?.slug === tf.responsavel)) && tf.responsavel) {
    const no = [...m.nos.values()].find((n) => n.slug === tf.responsavel);
    if (no) {
      const pts = curvaAmostrada({ x: no.x, y: no.y }, { x: tf.x, y: tf.y }, `${no.id}:${tf.id}`, 16);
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

function desenharNo(ctx: CanvasRenderingContext2D, n: NoDoMapa, P: (x: number, y: number) => Ponto, z: number, t: number, sprites: Sprites, selecionado: boolean, foco: Alvo | null, m: Mundo) {
  const s = P(n.x, n.y);
  const pulso = 1 + 0.04 * Math.sin(t * 1.7 + n.semente);
  const r = n.rm * z * pulso * (selecionado ? 1.18 : 1);
  const vizinho = foco && foco.tipo === 'no' && m.elos.some((e) => (e.de === foco.id && e.para === n.id) || (e.para === foco.id && e.de === n.id));
  const a = foco && !selecionado && !vizinho && foco.tipo === 'no' ? 0.45 : 1;
  const rr = Math.max(r, 7);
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

/** Tamanho da aranha em pixels de tela: cresce com o zoom e com a atividade, mas nunca some nem toma o mapa. */
export function tamanhoDaAranha(a: Aranha, z: number): number {
  return Math.max(24, Math.min(150, 30 * a.escala * Math.pow(z, 0.6) * (a.mestre ? 1.3 : 1)));
}

const RAIZES = [-0.135, -0.045, 0.045, 0.135];
const ANG_REPOUSO = [-52, -16, 20, 56];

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

function desenharPulso(ctx: CanvasRenderingContext2D, pu: Pulso, a: Ponto, b: Ponto | null, k: number, P: (x: number, y: number) => Ponto, z: number, ocupados: Ocupacao[]) {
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
  if (pu.texto && alfa > 0.4) {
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
  if (a.tipo === 'no') return (m.nos.get(a.id)?.nome ?? '').toUpperCase();
  if (a.tipo === 'tarefa') return curto(m.tarefas.get(a.id)?.titulo ?? '', 60);
  return (m.clusters.get(a.id)?.nome ?? '').toUpperCase();
}

export { COR_DA_CAMADA };
