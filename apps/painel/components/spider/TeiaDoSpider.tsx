'use client';

// A teia dos agentes inteira (porte do protótipo agentes/spider/identidade/prototipo-teia.html, agora com dado real):
// nós por camada nos anéis da galáxia, fios `comando`, `cria` e `conversa` com espessura pela contagem, pulsos de luz
// correndo nos fios vivos e o Spider andando pela teia. Estados: tecendo (ronda calma em volta do Sol), consertando
// (corre até onde havia um nó preso, faíscas de solda âmbar por 2 s), alerta (pernas da frente erguidas, pulso vermelho
// nos presos), dormindo (fios a 35%). Sons em lib/sons.ts (spiderTece, spiderConserta, spiderAlerta, spiderPairar).
import React, { useEffect, useId, useMemo, useRef } from 'react';
import { tocarSom } from '../../lib/sons';
import { COR_DA_CAMADA, type Camada } from '../../lib/camadas';
import { CorpoDoSpider } from './SpiderLogo';
import { TEXTO_DO_ESTADO, type EstadoDoSpider, type Teia } from './spider-api';
import estilos from './spider.module.css';

const NS = 'http://www.w3.org/2000/svg';
const CX = 500;
const CY = 360;
// anel por camada: raio x, raio y (elipse deitada como a galáxia) e rotação inicial
const ANEL: Record<Camada, [number, number, number]> = {
  sol: [0, 0, 0],
  diretor: [150, 112, 0.2],
  gerente: [255, 190, 0.9],
  fabrica: [330, 246, 0.5],
  worker: [400, 292, 1.4],
  agente: [445, 320, 2.3],
};
const NOME_DA_CAMADA: Record<Camada, string> = { sol: 'Sol (Vega)', diretor: 'Diretores', gerente: 'Gerentes', fabrica: 'Indústrias', worker: 'Workers', agente: 'Especialistas' };
const MAX_ROTULOS = 14;

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, pai?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  pai?.appendChild(e);
  return e;
}

interface Ponto {
  x: number;
  y: number;
}

export function TeiaDoSpider({ teia, estado, aoEscolher }: { teia: Teia | null; estado: EstadoDoSpider; aoEscolher?: (slug: string) => void }) {
  const prefixo = useId().replace(/[:]/g, '');
  const svgRef = useRef<SVGSVGElement>(null);
  const aranhaRef = useRef<SVGGElement>(null);
  const estadoRef = useRef<EstadoDoSpider>(estado);
  const consertarRef = useRef<string[]>([]);
  const antesRef = useRef<Set<string>>(new Set());
  const aoEscolherRef = useRef(aoEscolher);
  aoEscolherRef.current = aoEscolher;

  // quando o estado vira "consertando", o Spider vai aos nós que estavam presos na leitura anterior
  useEffect(() => {
    estadoRef.current = estado;
    if (estado === 'consertando') consertarRef.current = [...antesRef.current];
  }, [estado]);

  const camadasPresentes = useMemo(() => (Object.keys(NOME_DA_CAMADA) as Camada[]).filter((c) => teia?.nos.some((n) => n.camada === c)), [teia]);

  useEffect(() => {
    const svg = svgRef.current;
    const aranha = aranhaRef.current;
    if (!svg || !aranha || !teia) return;
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // o que estava preso antes desta leitura vira alvo do conserto
    const presosAgora = new Set(teia.nos.filter((n) => n.saude === 'preso').map((n) => n.id));
    const novoAlvo = [...antesRef.current].filter((id) => !presosAgora.has(id));
    if (novoAlvo.length) antesRef.current = new Set([...novoAlvo, ...presosAgora]);
    else antesRef.current = presosAgora;

    // nós (o Sol é o nó cujo id é teia.sol; quem não tem camada conhecida vai ao anel dos especialistas)
    const nos = teia.nos.map((n) => ({ ...n, camada: n.id === teia.sol ? ('sol' as Camada) : n.camada }));
    const pos = new Map<string, Ponto>();
    const porCamada = new Map<Camada, typeof nos>();
    nos.forEach((n) => porCamada.set(n.camada, [...(porCamada.get(n.camada) ?? []), n]));
    porCamada.forEach((lista, c) => {
      const [rx, ry, rot] = ANEL[c] ?? ANEL.agente;
      lista.forEach((n, i) => {
        const a = rot + (i / lista.length) * Math.PI * 2;
        pos.set(n.id, c === 'sol' ? { x: CX, y: CY } : { x: CX + rx * Math.cos(a), y: CY + ry * Math.sin(a) });
      });
    });

    svg.querySelectorAll('[data-dinamico]').forEach((e) => e.remove());
    const raiz = el('g', { 'data-dinamico': '1' });
    svg.insertBefore(raiz, aranha);
    const gAneis = el('g', { fill: 'none', stroke: '#aeb9ca', 'stroke-opacity': '.07' }, raiz);
    (Object.keys(ANEL) as Camada[]).filter((c) => c !== 'sol').forEach((c) => el('ellipse', { cx: CX, cy: CY, rx: ANEL[c][0], ry: ANEL[c][1] }, gAneis));
    const gFios = el('g', { fill: 'none', 'stroke-linecap': 'round' }, raiz);
    const gPulsos = el('g', {}, raiz);
    const gNos = el('g', {}, raiz);
    const gFaiscas = el('g', {}, raiz);

    const fios: { f: Teia['fios'][number]; path: SVGPathElement; len: number }[] = [];
    const pulsos: { fio: (typeof fios)[number]; t: number; v: number }[] = [];
    teia.fios.forEach((f) => {
      const a = pos.get(f.de);
      const b = pos.get(f.para);
      if (!a || !b) return;
      const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.06;
      const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.06;
      const largura = 0.9 + Math.min(2.6, Math.log2(1 + (f.n || 1)) * 0.55);
      const path = el('path', { d: `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`, stroke: '#eaf3ff', 'stroke-opacity': f.tipo === 'cria' ? '.28' : '.5', 'stroke-width': largura, 'stroke-dasharray': f.tipo === 'conversa' ? '2 5' : '' }, gFios);
      const item = { f, path, len: path.getTotalLength() };
      fios.push(item);
      if (f.tipo !== 'cria') pulsos.push({ fio: item, t: Math.random(), v: 0.05 + Math.min(0.25, (f.n || 1) / 60) });
    });

    const rotulos = nos.length <= MAX_ROTULOS * 3;
    const visual = new Map<string, { c: SVGCircleElement; h: SVGCircleElement; camada: Camada; saude: string }>();
    nos.forEach((n) => {
      const p = pos.get(n.id)!;
      const g = el('g', { transform: `translate(${p.x} ${p.y})`, style: 'cursor:pointer', 'data-slug': n.slug }, gNos);
      const r = n.camada === 'sol' ? 22 : n.camada === 'diretor' ? 11 : n.camada === 'worker' ? 5.5 : 8;
      const cor = COR_DA_CAMADA[n.camada] ?? '#fff';
      el('circle', { r: r + 7, fill: cor, 'fill-opacity': '.08' }, g);
      const c = el('circle', { r, fill: '#0a0a0c', stroke: cor, 'stroke-width': 2 }, g);
      const h = el('circle', { r: r + 11, fill: 'none', stroke: '#f87171', 'stroke-width': 1.5, opacity: 0 }, g);
      const tit = el('title', {}, g);
      tit.textContent = `${n.nome}${n.saude === 'preso' ? ' (preso)' : ''}`;
      if (rotulos || n.camada === 'sol' || n.camada === 'diretor') {
        const t = el('text', { y: r + 16, 'text-anchor': 'middle', fill: '#8e8e93', 'font-size': n.camada === 'sol' ? 13 : 10.5 }, g);
        t.textContent = n.nome;
      }
      g.addEventListener('pointerenter', () => tocarSom('spiderPairar'));
      g.addEventListener('click', () => aoEscolherRef.current?.(n.slug));
      visual.set(n.id, { c, h, camada: n.camada, saude: n.saude });
    });

    // aranha
    const S = { x: CX, y: CY - 52, ang: 0, fase: 'parada' as 'parada' | 'indo' | 'soldando', passo: 0, faseT: 0, caminho: [] as Ponto[], alvo: '' };
    const faiscas: { c: SVGCircleElement; x: number; y: number; vx: number; vy: number; vida: number }[] = [];
    const paiDe = (id: string) => teia.fios.find((f) => f.para === id && f.tipo === 'cria')?.de;
    const caminhoAte = (id: string): Ponto[] => [pos.get(teia.sol ?? '') ?? { x: CX, y: CY }, paiDe(id) ? pos.get(paiDe(id)!) : undefined, pos.get(id)].filter((p): p is Ponto => !!p);
    const faiscar = (x: number, y: number) => {
      for (let i = 0; i < 3; i++) {
        const c = el('circle', { r: 1.6, fill: '#ffcf70', cx: x, cy: y }, gFaiscas);
        const ang = Math.random() * Math.PI * 2;
        const v = 30 + Math.random() * 60;
        faiscas.push({ c, x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.5 + Math.random() * 0.3 });
      }
    };
    let ultimoEstado: EstadoDoSpider = estadoRef.current;

    let raf = 0;
    let ult = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - ult) / 1000);
      ult = agora;
      const t = agora / 1000;
      const est = estadoRef.current;
      const vivo = est !== 'dormindo';
      if (est !== ultimoEstado) {
        if (est === 'consertando') {
          const alvo = consertarRef.current.shift();
          S.fase = alvo && pos.has(alvo) ? 'indo' : 'parada';
          S.caminho = alvo ? caminhoAte(alvo) : [];
          S.passo = 0;
          S.alvo = alvo ?? '';
        }
        ultimoEstado = est;
      }
      fios.forEach((x) => x.path.setAttribute('stroke-opacity', String((x.f.tipo === 'cria' ? 0.28 : 0.5) * (est === 'dormindo' ? 0.35 : 1) * (0.85 + 0.15 * Math.sin(t * 1.3 + x.len)))));
      visual.forEach((v) => {
        const preso = v.saude === 'preso';
        v.c.setAttribute('stroke', preso ? '#f87171' : (COR_DA_CAMADA[v.camada] ?? '#fff'));
        v.h.setAttribute('opacity', String(preso ? (est === 'alerta' ? 0.5 + 0.5 * Math.sin(t * 5) : 0.35) : 0));
      });
      while (gPulsos.firstChild) gPulsos.removeChild(gPulsos.firstChild);
      if (vivo && !reduzir) {
        pulsos.forEach((p) => {
          p.t = (p.t + p.v * dt * (est === 'alerta' ? 1.8 : 1)) % 1;
          const pt = p.fio.path.getPointAtLength(p.t * p.fio.len);
          el('circle', { cx: pt.x, cy: pt.y, r: 2.2, fill: est === 'alerta' ? '#f87171' : '#eaf3ff' }, gPulsos);
        });
      }
      // movimento da aranha
      let alvoX = S.x;
      let alvoY = S.y;
      let vel = 0;
      if (est === 'consertando' && S.fase === 'indo' && S.caminho.length) {
        const p = S.caminho[S.passo];
        alvoX = p.x;
        alvoY = p.y;
        vel = 190;
        if (Math.hypot(p.x - S.x, p.y - S.y) < 6) {
          if (S.passo < S.caminho.length - 1) S.passo++;
          else {
            S.fase = 'soldando';
            S.faseT = 0;
          }
        }
      } else if (est === 'consertando' && S.fase === 'soldando') {
        S.faseT += dt;
        faiscar(S.x + (Math.random() - 0.5) * 10, S.y + (Math.random() - 0.5) * 10);
        if (S.faseT > 2.2) S.fase = 'parada';
      } else if (est === 'tecendo' || est === 'dormindo' || est === 'consertando') {
        const a = t * (est === 'dormindo' ? 0.05 : 0.18);
        alvoX = CX + 74 * Math.cos(a);
        alvoY = CY + 56 * Math.sin(a);
        vel = est === 'dormindo' ? 8 : 38;
      } else if (est === 'alerta') {
        alvoX = CX;
        alvoY = CY - 64;
        vel = 90;
      }
      const dx = alvoX - S.x;
      const dy = alvoY - S.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.5 && vel && !reduzir) {
        const passo = Math.min(dist, vel * dt);
        S.x += (dx / dist) * passo;
        S.y += (dy / dist) * passo;
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        const da = ((ang - S.ang + 540) % 360) - 180;
        S.ang += da * Math.min(1, dt * 8);
      }
      aranha.setAttribute('transform', `translate(${S.x} ${S.y}) rotate(${S.ang}) scale(0.42) translate(-100 -118)`);
      aranha.setAttribute('data-estado', est === 'consertando' && S.fase === 'indo' ? 'consertando' : est);
      for (let i = faiscas.length - 1; i >= 0; i--) {
        const f = faiscas[i];
        f.vida -= dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 90 * dt;
        f.c.setAttribute('cx', String(f.x));
        f.c.setAttribute('cy', String(f.y));
        f.c.setAttribute('opacity', String(Math.max(0, f.vida * 2)));
        if (f.vida <= 0) {
          f.c.remove();
          faiscas.splice(i, 1);
        }
      }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(raf);
      raiz.remove();
    };
  }, [teia]);

  return (
    <div className={estilos.palco} data-estado={estado}>
      <div className={estilos.estado} data-estado={estado} role="status">
        <span className={estilos.ponto} />
        <span>{TEXTO_DO_ESTADO[estado]}</span>
      </div>
      <svg ref={svgRef} className={estilos.teia} viewBox="0 0 1000 720" role="img" aria-label="Teia dos agentes com a aranha Spider">
        <g ref={aranhaRef} className={estilos.logo} data-estado={estado} transform={`translate(${CX} ${CY - 52}) scale(0.42) translate(-100 -118)`}>
          <CorpoDoSpider prefixo={prefixo} />
        </g>
      </svg>
      {teia ? (
        <ul className={estilos.legenda}>
          {camadasPresentes.map((c) => (
            <li key={c}>
              <i style={{ background: COR_DA_CAMADA[c] }} />
              {NOME_DA_CAMADA[c]}
            </li>
          ))}
          <li>
            <i style={{ background: '#f87171' }} />
            nó preso
          </li>
          <li>
            <i style={{ background: '#ffcf70' }} />
            solda (conserto)
          </li>
        </ul>
      ) : (
        <p className={estilos.lendo}>Lendo a teia…</p>
      )}
    </div>
  );
}
