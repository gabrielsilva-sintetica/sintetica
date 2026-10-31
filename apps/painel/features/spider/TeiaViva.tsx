'use client';

// A teia ao vivo do Spider (o criativo da página /spider e da janela da galáxia). Canvas 2D com luz aditiva:
//  - o fundo: a peça do Gemini Pro (2752 px) quando existe (public/painel/spider/teia/teia-fundo.webp) e, por cima ou no lugar, a
//    seda desenhada em código (raios e anéis que cedem para o centro, gotas de luz nos cruzamentos);
//  - o loop do Grok (teia-loop.webm) por baixo, em modo "screen", quando existe;
//  - os fios: um brilho largo e frio por baixo e o fio fino de gelo por cima; `conversa` em contas de luz, `comando` firme,
//    `cria` discreto; cometas de luz correm pelos fios vivos (vermelhos nos presos);
//  - os nós: a joia da camada (peça do Gemini Pro quando existe; senão, joia em código: anel hexagonal de titânio, grampos e
//    o gema na cor da camada), o Sol com coroa;
//  - o Spider (o logo animado por estado) andando pelos fios: patrulha quando tudo firme, vai ao nó preso e o rodeia no
//    alerta, corre e solda com faíscas âmbar ao consertar, dorme no centro quando nada acontece.
// Passar o mouse acende o nó e os fios dele e abre o cartão; clicar escolhe. Movimento reduzido: um quadro parado.
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { tocarSom } from '../../lib/sons';
import { COR_DA_CAMADA, type Camada } from '../../lib/camadas';
import { SpiderLogo } from '../../components/spider/SpiderLogo';
import { PECAS_DA_TEIA, carregarImagem } from '../../components/spider/pecas-da-teia';
import { haQuanto, type EstadoDoSpider, type Teia } from '../../components/spider/spider-api';
import { aneisDaSeda, curvaDoFio, graus, larguraDoFio, noSobOPonteiro, pontoNaCurva, posicionar, vizinhos, type Curva, type NoPosicionado, type Ponto } from './teia-viva';
import estilos from './teia-viva.module.css';

const NOME_DA_CAMADA: Record<Camada, string> = { sol: 'Sol (Vega)', diretor: 'Diretor', gerente: 'Gerente', fabrica: 'Indústria', worker: 'Worker', agente: 'Especialista' };
const FONTE = "600 11px ui-monospace, 'JetBrains Mono', 'SFMono-Regular', Menlo, monospace";
const DANGER = '248,113,113';
const GELO = '234,243,255';
const FRIO = '150,196,255';
const SOLDA = '255,207,112';

export interface TeiaVivaProps {
  teia: Teia | null;
  estado: EstadoDoSpider;
  /** só estas camadas ficam acesas (null = todas) */
  camadasAtivas?: ReadonlySet<Camada> | null;
  soPresos?: boolean;
  aoEscolher?: (slug: string) => void;
  className?: string;
}

interface Cena {
  nos: Map<string, NoPosicionado>;
  fios: { de: NoPosicionado; para: NoPosicionado; tipo: 'cria' | 'conversa' | 'comando'; n: number; curva: Curva; largura: number; fase: number; vel: number }[];
  seda: Ponto[][];
  vizinhos: Map<string, string[]>;
  centro: Ponto;
  sol: string | null;
}

interface Sprites {
  fundo: HTMLImageElement | null;
  nos: Partial<Record<Camada, HTMLImageElement>>;
}

export function TeiaViva({ teia, estado, camadasAtivas = null, soPresos = false, aoEscolher, className }: TeiaVivaProps) {
  const idDoPalco = useId();
  const palcoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const aranhaRef = useRef<HTMLDivElement>(null);
  const [tamanho, setTamanho] = useState({ w: 0, h: 0 });
  const [sobre, setSobre] = useState<{ id: string; x: number; y: number } | null>(null);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [loopOk, setLoopOk] = useState(false);
  const [fundoOk, setFundoOk] = useState(false);

  // o que o laço de desenho lê sem recriar o laço
  const cenaRef = useRef<Cena | null>(null);
  const spritesRef = useRef<Sprites>({ fundo: null, nos: {} });
  const vivoRef = useRef({ estado, camadasAtivas, soPresos, sobre: sobre?.id ?? null, escolhido });
  vivoRef.current = { estado, camadasAtivas, soPresos, sobre: sobre?.id ?? null, escolhido };
  const reduzir = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // tamanho do palco
  useEffect(() => {
    const el = palcoRef.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      setTamanho({ w: Math.round(r.width), h: Math.round(r.height) });
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // a arte dos Workers: carrega o que já existe
  useEffect(() => {
    let vivo = true;
    void carregarImagem(PECAS_DA_TEIA.fundo).then((img) => {
      if (!vivo) return;
      spritesRef.current.fundo = img;
      setFundoOk(!!img);
    });
    (Object.keys(PECAS_DA_TEIA.nos) as Camada[]).forEach((c) => {
      void carregarImagem(PECAS_DA_TEIA.nos[c]).then((img) => {
        if (vivo && img) spritesRef.current.nos[c] = img;
      });
    });
    return () => {
      vivo = false;
    };
  }, []);

  // a cena: posições, curvas e seda
  const cena = useMemo<Cena | null>(() => {
    if (!teia || tamanho.w < 80 || tamanho.h < 80) return null;
    const nos = posicionar(teia.nos, teia.sol, tamanho.w, tamanho.h);
    const g = graus(teia.fios);
    nos.forEach((n) => (n.grau = g.get(n.id) ?? 0));
    const fios = teia.fios
      .map((f) => {
        const de = nos.get(f.de);
        const para = nos.get(f.para);
        if (!de || !para) return null;
        const chave = `${f.de}>${f.para}`;
        const semente = (de.semente + para.semente) % 997;
        return { de, para, tipo: f.tipo, n: f.n, curva: curvaDoFio(de, para, chave), largura: larguraDoFio(f.n), fase: (semente % 100) / 100, vel: 0.07 + Math.min(0.22, f.n / 70) };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    return { nos, fios, seda: aneisDaSeda(tamanho.w, tamanho.h, [0.1, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.72, 0.81, 0.9, 0.98]), vizinhos: vizinhos(teia.fios), centro: { x: tamanho.w / 2, y: tamanho.h / 2 }, sol: teia.sol };
  }, [teia, tamanho]);
  cenaRef.current = cena;

  const escolher = useCallback(
    (slug: string) => {
      setEscolhido(slug);
      aoEscolher?.(slug);
    },
    [aoEscolher],
  );

  // o laço de desenho
  useEffect(() => {
    const canvas = canvasRef.current;
    const palco = palcoRef.current;
    if (!canvas || !palco || tamanho.w < 80) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(tamanho.w * dpr);
    canvas.height = Math.round(tamanho.h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const aranha = { x: tamanho.w / 2, y: tamanho.h / 2 - 40, ang: 0, alvo: null as string | null, atual: null as string | null, espera: 0, fase: 'andando' as 'andando' | 'soldando' | 'rondando', rodando: 0 };
    const faiscas: { x: number; y: number; vx: number; vy: number; vida: number }[] = [];
    let visivel = true;
    let raf = 0;
    let ult = performance.now();
    const io = new IntersectionObserver((e) => (visivel = e[0]?.isIntersecting ?? true), { threshold: 0 });
    io.observe(palco);

    const escolherAlvo = (c: Cena, est: EstadoDoSpider) => {
      const todos = [...c.nos.values()].filter((n) => n.camada !== 'sol');
      if (!todos.length) return null;
      if (est === 'alerta') return todos.find((n) => n.saude === 'preso')?.id ?? todos[0]!.id;
      if (est === 'consertando') return todos[Math.floor(Math.random() * todos.length)]!.id;
      const vz = aranha.atual ? c.vizinhos.get(aranha.atual) : null;
      const ids = vz && vz.length ? vz : [...(c.sol ? [c.sol] : []), ...todos.map((n) => n.id)];
      return ids[Math.floor(Math.random() * ids.length)] ?? null;
    };

    const desenhar = (agora: number) => {
      const dt = Math.min(0.05, (agora - ult) / 1000);
      ult = agora;
      if (!visivel && !reduzir) {
        raf = requestAnimationFrame(desenhar);
        return;
      }
      const t = agora / 1000;
      const c = cenaRef.current;
      const { estado: est, camadasAtivas: ativas, soPresos: presos, sobre: idSobre, escolhido: idEsc } = vivoRef.current;
      const { w, h } = tamanho;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      const adormecido = est === 'dormindo';
      const alerta = est === 'alerta';
      const brilho = adormecido ? 0.45 : 1;

      // fundo (arte do Gemini Pro)
      const fundo = spritesRef.current.fundo;
      if (fundo) {
        const esc = Math.max(w / fundo.width, h / fundo.height) * (1.04 + 0.012 * Math.sin(t * 0.12));
        const fw = fundo.width * esc;
        const fh = fundo.height * esc;
        ctx.globalAlpha = 0.85 * brilho;
        ctx.drawImage(fundo, (w - fw) / 2, (h - fh) / 2, fw, fh);
        ctx.globalAlpha = 1;
      }

      if (!c) {
        if (!reduzir) raf = requestAnimationFrame(desenhar);
        return;
      }

      const visivelNo = (n: NoPosicionado) => (!ativas || ativas.has(n.camada)) && (!presos || n.saude === 'preso' || n.camada === 'sol');
      const ligado = (id: string) => (idSobre ?? idEsc) === id;
      const foco = idSobre ?? idEsc;
      const conectado = (f: Cena['fios'][number]) => !foco || f.de.id === foco || f.para.id === foco;

      // seda decorativa: raios e anéis que cedem para o centro
      // com a arte dos Workers no fundo a seda em código vira só textura (senão seriam duas teias uma sobre a outra)
      const seda = fundo ? 0.35 : 1;
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = `rgba(174,185,202,${0.075 * brilho * seda})`;
      const lados = c.seda[0]?.length ?? 0;
      for (let i = 0; i < lados; i++) {
        const ponta = c.seda[c.seda.length - 1]![i]!;
        ctx.beginPath();
        ctx.moveTo(c.centro.x, c.centro.y);
        ctx.lineTo(ponta.x, ponta.y);
        ctx.stroke();
      }
      c.seda.forEach((anel, k) => {
        ctx.beginPath();
        anel.forEach((p, i) => {
          const q = anel[(i + 1) % anel.length]!;
          const mx = (p.x + q.x) / 2;
          const my = (p.y + q.y) / 2;
          const cx = mx + (c.centro.x - mx) * 0.1;
          const cy = my + (c.centro.y - my) * 0.1;
          if (i === 0) ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(cx, cy, q.x, q.y);
        });
        ctx.stroke();
        if (k % 2 === 0) {
          ctx.fillStyle = `rgba(${GELO},${0.22 * brilho * seda})`;
          anel.forEach((p) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      });

      // os fios (luz aditiva)
      ctx.globalCompositeOperation = 'lighter';
      for (const f of c.fios) {
        if (!visivelNo(f.de) || !visivelNo(f.para)) continue;
        const preso = f.de.saude === 'preso' || f.para.saude === 'preso';
        const base = f.tipo === 'cria' ? 0.2 : f.tipo === 'conversa' ? 0.36 : 0.5;
        const k = (conectado(f) ? (foco ? 1.9 : 1) : 0.22) * brilho;
        const cor = preso && alerta ? DANGER : f.tipo === 'comando' ? GELO : FRIO;
        const { a, c: ctrl, b } = f.curva;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y);
        ctx.setLineDash([]);
        ctx.lineCap = 'round';
        ctx.lineWidth = f.largura * 4.2;
        ctx.strokeStyle = `rgba(${preso && alerta ? DANGER : FRIO},${0.05 * k * (f.tipo === 'cria' ? 0.6 : 1)})`;
        ctx.stroke();
        ctx.setLineDash(f.tipo === 'conversa' ? [1, 7] : []);
        ctx.lineWidth = f.largura * (f.tipo === 'conversa' ? 1.5 : 1);
        ctx.strokeStyle = `rgba(${cor},${Math.min(0.95, base * k)})`;
        ctx.stroke();
        ctx.setLineDash([]);
        // cometas de luz nos fios vivos
        if (!adormecido && !reduzir && f.tipo !== 'cria') {
          for (let q = 0; q < 2; q++) {
            const fase = (t * f.vel * (alerta && preso ? 2 : 1) + f.fase + q * 0.5) % 1;
            for (let cauda = 0; cauda < 5; cauda++) {
              const p = pontoNaCurva(f.curva, Math.max(0, fase - cauda * 0.012));
              const raio = (7 - cauda * 1.1) * (conectado(f) ? 1 : 0.6);
              const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, raio);
              g.addColorStop(0, `rgba(${preso && alerta ? DANGER : GELO},${(0.85 - cauda * 0.17) * (conectado(f) ? 1 : 0.25)})`);
              g.addColorStop(1, `rgba(${preso && alerta ? DANGER : FRIO},0)`);
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(p.x, p.y, raio, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // os nós (de trás para a frente)
      const ordem = [...c.nos.values()].sort((x, y) => x.prof - y.prof);
      for (const n of ordem) {
        const ativo = visivelNo(n);
        const a = (ativo ? (foco && !ligado(n.id) && !(c.vizinhos.get(foco)?.includes(n.id)) ? 0.4 : 1) : 0.12) * brilho;
        const pulso = 1 + 0.05 * Math.sin(t * 1.7 + n.semente);
        const sobreEste = ligado(n.id);
        const r = n.r * pulso * (sobreEste ? 1.28 : 1);
        const preso = n.saude === 'preso';
        const sprite = spritesRef.current.nos[n.camada];
        ctx.globalCompositeOperation = 'lighter';
        // halo
        const halo = ctx.createRadialGradient(n.x, n.y, r * 0.4, n.x, n.y, r * (n.camada === 'sol' ? 5.2 : 2.7));
        halo.addColorStop(0, hexA(n.cor, (n.camada === 'sol' ? 0.42 : 0.22) * a));
        halo.addColorStop(1, hexA(n.cor, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * (n.camada === 'sol' ? 5.2 : 2.7), 0, Math.PI * 2);
        ctx.fill();
        if (sprite) {
          const s = r * (n.camada === 'sol' ? 5.4 : 4.6);
          ctx.globalAlpha = a;
          ctx.drawImage(sprite, n.x - s / 2, n.y - s / 2, s, s);
          ctx.globalAlpha = 1;
        } else {
          joiaEmCodigo(ctx, n, r, a, t);
        }
        // coroa do Sol
        if (n.camada === 'sol') {
          ctx.strokeStyle = `rgba(${GELO},${0.35 * a})`;
          ctx.lineWidth = 1;
          for (let i = 0; i < 24; i++) {
            const ang = (i / 24) * Math.PI * 2 + t * 0.05;
            const len = i % 2 ? r * 0.7 : r * 1.3;
            ctx.beginPath();
            ctx.moveTo(n.x + Math.cos(ang) * r * 1.9, n.y + Math.sin(ang) * r * 1.9);
            ctx.lineTo(n.x + Math.cos(ang) * (r * 1.9 + len), n.y + Math.sin(ang) * (r * 1.9 + len));
            ctx.stroke();
          }
        }
        // preso: anel tracejado que gira
        if (preso && ativo) {
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(t * (alerta ? 1.6 : 0.5));
          ctx.setLineDash([4, 5]);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = `rgba(${DANGER},${(alerta ? 0.55 + 0.4 * Math.sin(t * 5) : 0.45) * brilho})`;
          ctx.beginPath();
          ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // nomes: o que está sob o ponteiro, o Sol, os presos, os vizinhos do foco e os Diretores; um nome que bateria noutro
      // já desenhado tenta ficar em cima da joia e, se ainda bater, some (o cartão do nó sempre diz quem é)
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = FONTE;
      ctx.textAlign = 'center';
      const prioridade = (n: NoPosicionado) => (ligado(n.id) ? 0 : n.camada === 'sol' ? 1 : n.saude === 'preso' ? 2 : foco && c.vizinhos.get(foco)?.includes(n.id) ? 3 : n.camada === 'diretor' ? 4 : 9);
      const candidatos = ordem.filter((n) => visivelNo(n) && prioridade(n) < 9).sort((x, y) => prioridade(x) - prioridade(y));
      const ocupados: { x0: number; y0: number; x1: number; y1: number }[] = [];
      const bate = (r: { x0: number; y0: number; x1: number; y1: number }) => ocupados.some((o) => r.x0 < o.x1 + 4 && r.x1 > o.x0 - 4 && r.y0 < o.y1 + 2 && r.y1 > o.y0 - 2);
      for (const n of candidatos) {
        const nome = (n.camada === 'sol' ? 'VEGA' : n.nome.length > 26 ? `${n.nome.slice(0, 25)}…` : n.nome).toUpperCase();
        const largura = ctx.measureText(nome).width;
        const embaixo = n.y + n.r * 2.5 + 8;
        const emCima = n.y - n.r * 2.3 - 2;
        const tenta = (y: number) => ({ x0: n.x - largura / 2, x1: n.x + largura / 2, y0: y - 10, y1: y + 3 });
        let y = embaixo;
        let r = tenta(y);
        if (bate(r) && prioridade(n) > 0) {
          y = emCima;
          r = tenta(y);
          if (bate(r)) continue;
        }
        ocupados.push(r);
        ctx.shadowColor = 'rgba(0,0,0,0.95)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = ligado(n.id) ? `rgba(${GELO},1)` : n.saude === 'preso' ? `rgba(${DANGER},0.95)` : `rgba(200,214,232,${0.82 * brilho})`;
        ctx.fillText(nome, n.x, y);
        ctx.shadowBlur = 0;
      }

      // aranha: onde está, para onde vai
      if (!reduzir && !adormecido && c.nos.size > 0) {
        if (!aranha.alvo || !c.nos.has(aranha.alvo)) {
          aranha.alvo = escolherAlvo(c, est);
          aranha.fase = 'andando';
        }
        const alvo = aranha.alvo ? c.nos.get(aranha.alvo) : null;
        if (alvo) {
          const vel = est === 'consertando' ? 200 : est === 'alerta' ? 120 : 44;
          if (aranha.fase === 'andando') {
            const dx = alvo.x - aranha.x;
            const dy = alvo.y - aranha.y;
            const d = Math.hypot(dx, dy);
            const passo = Math.min(d, vel * dt * Math.max(0.6, w / 1000));
            if (d > 1) {
              aranha.x += (dx / d) * passo;
              aranha.y += (dy / d) * passo;
              const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
              const da = ((ang - aranha.ang + 540) % 360) - 180;
              aranha.ang += da * Math.min(1, dt * 8);
            }
            if (d < alvo.r * 1.6 + 4) {
              aranha.atual = alvo.id;
              aranha.fase = est === 'consertando' ? 'soldando' : est === 'alerta' ? 'rondando' : 'andando';
              aranha.espera = est === 'consertando' ? 2.2 : est === 'alerta' ? 99 : 0.8 + Math.random() * 1.8;
              if (aranha.fase === 'andando') aranha.alvo = null;
            }
          } else if (aranha.fase === 'soldando') {
            aranha.espera -= dt;
            for (let i = 0; i < 3; i++) {
              const ang = Math.random() * Math.PI * 2;
              const v = 40 + Math.random() * 90;
              faiscas.push({ x: aranha.x, y: aranha.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.5 + Math.random() * 0.4 });
            }
            if (aranha.espera <= 0) {
              aranha.fase = 'andando';
              aranha.alvo = null;
            }
          } else if (aranha.fase === 'rondando') {
            aranha.rodando += dt * 1.4;
            const raio = alvo.r * 2.7;
            const tx = alvo.x + Math.cos(aranha.rodando) * raio;
            const ty = alvo.y + Math.sin(aranha.rodando) * raio;
            aranha.ang = (Math.atan2(ty - aranha.y, tx - aranha.x) * 180) / Math.PI + 90;
            aranha.x = tx;
            aranha.y = ty;
            // quando o nó deixa de estar preso (ou o estado muda), segue
            if (est !== 'alerta' || alvo.saude !== 'preso') {
              aranha.fase = 'andando';
              aranha.alvo = null;
            }
          }
        }
      } else if (adormecido) {
        aranha.x += (c.centro.x - aranha.x) * Math.min(1, dt * 2);
        aranha.y += (c.centro.y + 46 - aranha.y) * Math.min(1, dt * 2);
      } else if (reduzir) {
        aranha.x = c.centro.x;
        aranha.y = c.centro.y + 46;
      }
      const el = aranhaRef.current;
      if (el) el.style.transform = `translate(${aranha.x - 30}px, ${aranha.y - 30}px) rotate(${aranha.ang}deg)`;

      // faíscas de solda
      ctx.globalCompositeOperation = 'lighter';
      for (let i = faiscas.length - 1; i >= 0; i--) {
        const f = faiscas[i]!;
        f.vida -= dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 120 * dt;
        if (f.vida <= 0) {
          faiscas.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${SOLDA},${Math.min(1, f.vida * 2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      // movimento reduzido: um quadro novo a cada meio segundo (acompanha os dados sem animar)
      raf = reduzir ? window.setTimeout(() => (raf = requestAnimationFrame(desenhar)), 500) as unknown as number : requestAnimationFrame(desenhar);
    };

    raf = requestAnimationFrame(desenhar);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [tamanho, reduzir]);

  // ponteiro: acende o nó, abre o cartão e escolhe
  const aoMover = (e: React.PointerEvent) => {
    const c = cenaRef.current;
    const palco = palcoRef.current;
    if (!c || !palco) return;
    const r = palco.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    const n = noSobOPonteiro(c.nos.values(), p, e.pointerType === 'touch' ? 16 : 8);
    if (n && (!camadasAtivas || camadasAtivas.has(n.camada))) {
      if (sobre?.id !== n.id) {
        tocarSom('spiderPairar');
        setSobre({ id: n.id, x: n.x, y: n.y });
      }
    } else if (sobre) setSobre(null);
  };
  const aoClicar = () => {
    if (sobre) {
      const n = cena?.nos.get(sobre.id);
      if (n) escolher(n.slug);
    }
  };

  const noDoCartao = sobre ? cena?.nos.get(sobre.id) ?? null : null;
  const vizinhosDoCartao = noDoCartao && cena ? (cena.vizinhos.get(noDoCartao.id) ?? []).length : 0;
  const lista = useMemo(() => (cena ? [...cena.nos.values()].sort((a, b) => a.nome.localeCompare(b.nome)) : []), [cena]);

  return (
    <div
      ref={palcoRef}
      className={`${estilos.palco} ${className ?? ''}`}
      data-estado={estado}
      onPointerMove={aoMover}
      onPointerLeave={() => setSobre(null)}
      onClick={aoClicar}
      id={idDoPalco}
    >
      {!fundoOk ? <span className={estilos.nebulosa} aria-hidden="true" /> : null}
      <video
        className={estilos.loop}
        src={PECAS_DA_TEIA.loop}
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        onLoadedData={() => setLoopOk(true)}
        onError={() => setLoopOk(false)}
        data-ok={loopOk}
      />
      <canvas ref={canvasRef} className={estilos.tela} style={{ width: tamanho.w, height: tamanho.h, cursor: sobre ? 'pointer' : 'default' }} role="img" aria-label="Teia dos agentes: nós são agentes e fios mostram quem criou quem, quem conversou e os comandos do Vega" />
      <div ref={aranhaRef} className={estilos.aranha} aria-hidden="true">
        <SpiderLogo tamanho={60} estado={estado} titulo="Spider" />
      </div>

      {noDoCartao ? (
        <div
          className={estilos.cartao}
          role="status"
          style={{ left: Math.min(Math.max(noDoCartao.x, 130), Math.max(130, tamanho.w - 130)), top: noDoCartao.y > tamanho.h * 0.62 ? noDoCartao.y - noDoCartao.r * 2.6 : noDoCartao.y + noDoCartao.r * 2.6 + 20 }}
          data-acima={noDoCartao.y > tamanho.h * 0.62}
          data-saude={noDoCartao.saude}
        >
          <span className={estilos.cartaoCamada} style={{ color: COR_DA_CAMADA[noDoCartao.camada] }}>
            {NOME_DA_CAMADA[noDoCartao.camada]}
          </span>
          <strong>{noDoCartao.nome}</strong>
          <span className={estilos.cartaoLinha}>
            {noDoCartao.saude === 'preso' ? 'Preso: sem sinal há horas' : noDoCartao.saude === 'offline' ? 'Offline' : noDoCartao.status ? `Estado: ${noDoCartao.status}` : 'Firme'}
            {noDoCartao.ultimoSinal ? ` · sinal ${haQuanto(noDoCartao.ultimoSinal)}` : ''}
          </span>
          <span className={estilos.cartaoLinha}>
            {noDoCartao.grau} fio{noDoCartao.grau === 1 ? '' : 's'} · {vizinhosDoCartao} ligação{vizinhosDoCartao === 1 ? '' : 'ões'}
          </span>
          {aoEscolher ? <span className={estilos.cartaoDica}>Clique para falar com ele pelo Vega</span> : null}
        </div>
      ) : null}

      {/* leitor de tela e teclado: a mesma teia como lista */}
      <ul className={estilos.soLeitor}>
        {lista.map((n) => (
          <li key={n.id}>
            <button type="button" onFocus={() => setSobre({ id: n.id, x: n.x, y: n.y })} onBlur={() => setSobre(null)} onClick={() => escolher(n.slug)}>
              {n.nome}, {NOME_DA_CAMADA[n.camada]}, {n.saude === 'preso' ? 'preso' : n.saude === 'offline' ? 'offline' : 'firme'}
            </button>
          </li>
        ))}
      </ul>

      {!teia ? <p className={estilos.lendo}>Lendo a teia…</p> : null}
    </div>
  );
}

/** "#rrggbb" + alfa → "rgba(...)". */
function hexA(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}

/** A joia de uma camada em código: anel hexagonal de titânio com grampos e o gema na cor da camada. */
function joiaEmCodigo(ctx: CanvasRenderingContext2D, n: NoPosicionado, r: number, a: number, t: number) {
  const hex = (raio: number, giro: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = giro + (i / 6) * Math.PI * 2;
      const x = n.x + Math.cos(ang) * raio;
      const y = n.y + Math.sin(ang) * raio;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };
  ctx.globalCompositeOperation = 'source-over';
  // anel de titânio
  ctx.lineJoin = 'round';
  hex(r * 1.55, Math.PI / 6);
  ctx.strokeStyle = `rgba(190,205,225,${0.72 * a})`;
  ctx.lineWidth = Math.max(1.4, r * 0.16);
  ctx.stroke();
  hex(r * 1.28, Math.PI / 6);
  ctx.strokeStyle = `rgba(110,124,145,${0.7 * a})`;
  ctx.lineWidth = 1;
  ctx.stroke();
  // grampos nos vértices
  ctx.fillStyle = `rgba(222,232,246,${0.85 * a})`;
  for (let i = 0; i < 6; i++) {
    const ang = Math.PI / 6 + (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(n.x + Math.cos(ang) * r * 1.55, n.y + Math.sin(ang) * r * 1.55, Math.max(1.2, r * 0.13), 0, Math.PI * 2);
    ctx.fill();
  }
  // fios que prendem a joia ao anel
  ctx.strokeStyle = `rgba(${GELO},${0.35 * a})`;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 6; i++) {
    const ang = Math.PI / 6 + (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(n.x + Math.cos(ang) * r * 0.85, n.y + Math.sin(ang) * r * 0.85);
    ctx.lineTo(n.x + Math.cos(ang) * r * 1.5, n.y + Math.sin(ang) * r * 1.5);
    ctx.stroke();
  }
  // o gema
  const g = ctx.createRadialGradient(n.x - r * 0.3, n.y - r * 0.34, r * 0.05, n.x, n.y, r * 0.95);
  g.addColorStop(0, `rgba(255,255,255,${0.98 * a})`);
  g.addColorStop(0.35, hexA(n.cor, 0.95 * a));
  g.addColorStop(1, hexA(n.cor, 0.38 * a));
  ctx.fillStyle = g;
  hex(r * 0.92, t * 0.15 * (n.camada === 'sol' ? 1 : 0) + Math.PI / 6);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.5 * a})`;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // reflexo
  ctx.fillStyle = `rgba(255,255,255,${0.7 * a})`;
  ctx.beginPath();
  ctx.ellipse(n.x - r * 0.28, n.y - r * 0.32, r * 0.2, r * 0.11, -0.6, 0, Math.PI * 2);
  ctx.fill();
}
