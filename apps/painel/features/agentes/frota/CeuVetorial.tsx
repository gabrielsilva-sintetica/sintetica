'use client';

// O céu da galáxia em canvas, todo em vetor (ver ceu.ts): estrelas, nebulosas e filamentos nítidos em qualquer zoom, com
// paralaxe de quatro camadas. Substitui as três imagens emendadas que embaçavam ao ampliar. Quem manda na câmera (a galáxia)
// chama `desenhar()` a cada quadro em que ela se mexe; aqui só se lê o deslocamento e o zoom pela função `lerCamera`.
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { ceuEmSvg, corComAlfa, gerarCeu, type CamadaDoCeu } from './ceu';
import estilos from './galaxia.module.css';

/** O que o céu precisa da câmera: o deslocamento do mundo na tela (px) e o zoom em relação ao quadro inicial. */
export interface VistaDoCeu {
  deslocX: number;
  deslocY: number;
  zoomRel: number;
}
export interface CeuVetorialAcoes {
  desenhar: () => void;
  /** o céu como texto SVG (para baixar) */
  svg: () => string;
}

export const CeuVetorial = React.memo(
  forwardRef<CeuVetorialAcoes, { lerCamera: () => VistaDoCeu; ligado?: boolean }>(function CeuVetorial({ lerCamera, ligado = true }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const camadas = useMemo(() => gerarCeu(), []);
    const tamanho = useRef({ w: 0, h: 0, dpr: 1 });
    const lerRef = useRef(lerCamera);
    lerRef.current = lerCamera;
    const ligadoRef = useRef(ligado);
    ligadoRef.current = ligado;

    const desenhar = React.useCallback(() => {
      const cv = canvasRef.current;
      const ctx = cv?.getContext('2d');
      const { w, h, dpr } = tamanho.current;
      if (!cv || !ctx || !w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!ligadoRef.current) return;
      const v = lerRef.current();
      for (const c of camadas) desenharCamada(ctx, c, v, w, h);
    }, [camadas]);

    useImperativeHandle(ref, () => ({ desenhar, svg: () => ceuEmSvg(camadas) }), [desenhar, camadas]);

    useEffect(() => {
      const cv = canvasRef.current;
      if (!cv) return;
      const medir = () => {
        const r = cv.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        tamanho.current = { w: r.width, h: r.height, dpr };
        cv.width = Math.max(1, Math.round(r.width * dpr));
        cv.height = Math.max(1, Math.round(r.height * dpr));
        desenhar();
      };
      medir();
      if (typeof ResizeObserver === 'undefined') return;
      const obs = new ResizeObserver(medir);
      obs.observe(cv);
      return () => obs.disconnect();
    }, [desenhar]);

    useEffect(() => desenhar(), [ligado, desenhar]);

    return <canvas ref={canvasRef} className={estilos.ceuVetorial} aria-hidden="true" />;
  }),
);

function desenharCamada(ctx: CanvasRenderingContext2D, c: CamadaDoCeu, v: VistaDoCeu, w: number, h: number) {
  const k = Math.pow(v.zoomRel, c.crescimento);
  const lado = c.lado * k;
  const ox = v.deslocX * c.fator + w / 2;
  const oy = v.deslocY * c.fator + h / 2;
  // quais ladrilhos do mosaico cobrem a tela (o céu se repete em todas as direções)
  const i0 = Math.floor((-ox - 400 * k) / lado);
  const i1 = Math.ceil((w - ox + 400 * k) / lado);
  const j0 = Math.floor((-oy - 400 * k) / lado);
  const j1 = Math.ceil((h - oy + 400 * k) / lado);
  if ((i1 - i0) * (j1 - j0) > 64) return;

  if (c.nebulosas.length) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        for (const b of c.nebulosas) {
          const x = ox + i * lado + b.x * k;
          const y = oy + j * lado + b.y * k;
          const r = b.raio * k;
          if (x + r < 0 || x - r > w || y + r < 0 || y - r > h) continue;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, corComAlfa(b.cor, b.alfa));
          g.addColorStop(0.45, corComAlfa(b.cor, b.alfa * 0.4));
          g.addColorStop(1, corComAlfa(b.cor, 0));
          ctx.fillStyle = g;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  for (const f of c.filamentos) {
    ctx.lineCap = 'round';
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const ax = ox + i * lado;
        const ay = oy + j * lado;
        const [p0, c1, c2, p1] = f.pts;
        const xs = [p0![0], c1![0], c2![0], p1![0]].map((x) => ax + x * k);
        const ys = [p0![1], c1![1], c2![1], p1![1]].map((y) => ay + y * k);
        if (Math.max(...xs) < 0 || Math.min(...xs) > w || Math.max(...ys) < 0 || Math.min(...ys) > h) continue;
        ctx.beginPath();
        ctx.moveTo(xs[0]!, ys[0]!);
        ctx.bezierCurveTo(xs[1]!, ys[1]!, xs[2]!, ys[2]!, xs[3]!, ys[3]!);
        // um halo largo e fraco por baixo e o fio nítido por cima
        ctx.strokeStyle = corComAlfa(f.cor, f.alfa * 0.28);
        ctx.lineWidth = f.largura * 4.5;
        ctx.stroke();
        ctx.strokeStyle = corComAlfa(f.cor, f.alfa);
        ctx.lineWidth = f.largura;
        ctx.stroke();
      }
    }
  }

  for (const e of c.estrelas) {
    for (let i = i0; i <= i1; i++) {
      const x = ox + i * lado + e.x * k;
      if (x < -8 || x > w + 8) continue;
      for (let j = j0; j <= j1; j++) {
        const y = oy + j * lado + e.y * k;
        if (y < -8 || y > h + 8) continue;
        ctx.fillStyle = corComAlfa(e.cor, e.brilho);
        if (e.r < 0.9) ctx.fillRect(x - e.r, y - e.r, e.r * 2, e.r * 2);
        else {
          ctx.beginPath();
          ctx.arc(x, y, e.r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (e.raios) {
          const l = e.r * 5.5;
          ctx.strokeStyle = corComAlfa(e.cor, e.brilho * 0.45);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x, y - l);
          ctx.lineTo(x, y + l);
          ctx.moveTo(x - l, y);
          ctx.lineTo(x + l, y);
          ctx.stroke();
          const halo = ctx.createRadialGradient(x, y, 0, x, y, e.r * 4);
          halo.addColorStop(0, corComAlfa(e.cor, 0.35));
          halo.addColorStop(1, corComAlfa(e.cor, 0));
          ctx.fillStyle = halo;
          ctx.fillRect(x - e.r * 4, y - e.r * 4, e.r * 8, e.r * 8);
        }
      }
    }
  }
}
