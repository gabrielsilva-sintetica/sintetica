'use client';

// O motor de níveis de detalhe da galáxia: o índice e os manifestos (lidos do bucket, sem deploy), o aviso de câmera que
// os corpos ouvem para refazer a conta dos ladrilhos e o registro de quem está perto do centro, que dá o limite de zoom.
import { useEffect, useState } from 'react';
import { BASE_DO_LOD, ladoMaximo, urlDoManifesto, type Indice, type Manifesto } from './piramide';

// ---- índice e manifestos ----
let indice: Promise<Indice | null> | null = null;
const manifestos = new Map<string, Promise<Manifesto | null>>();
const prontosAgora = new Map<string, Manifesto | null>();

function lerIndice(): Promise<Indice | null> {
  if (!indice) {
    indice = fetch(`${BASE_DO_LOD}/indice.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? (r.json() as Promise<Indice>) : null))
      .catch(() => null);
  }
  return indice;
}

export function lerManifesto(corpo: string): Promise<Manifesto | null> {
  let p = manifestos.get(corpo);
  if (!p) {
    p = lerIndice().then(async (ind) => {
      const versao = ind?.corpos[corpo];
      if (!versao) return null;
      try {
        const r = await fetch(`${urlDoManifesto(corpo)}?v=${encodeURIComponent(versao)}`);
        return r.ok ? ((await r.json()) as Manifesto) : null;
      } catch {
        return null;
      }
    });
    p.then((m) => prontosAgora.set(corpo, m));
    manifestos.set(corpo, p);
  }
  return p;
}

/** O manifesto do corpo, quando chegar; null = o corpo não tem pirâmide (desenha a peça como sempre). Só pede quando `ativo`. */
export function useManifesto(corpo: string | undefined, ativo = true): Manifesto | null {
  const [m, setM] = useState<Manifesto | null>(() => (corpo ? prontosAgora.get(corpo) ?? null : null));
  useEffect(() => {
    if (!corpo || !ativo) return;
    let vivo = true;
    lerManifesto(corpo).then((r) => vivo && setM(r));
    return () => {
      vivo = false;
    };
  }, [corpo, ativo]);
  return corpo ? m : null;
}

// ---- câmera ----
type Ouvinte = () => void;
const ouvintesDaCamera = new Set<Ouvinte>();
let zoomAtual = 1;
let quadro = 0;

/** A galáxia chama a cada mudança de câmera (com o zoom absoluto); os corpos refazem a conta no quadro seguinte. */
export function avisarCamera(zoom: number) {
  zoomAtual = zoom;
  if (quadro || typeof requestAnimationFrame !== 'function') return;
  quadro = requestAnimationFrame(() => {
    quadro = 0;
    for (const f of ouvintesDaCamera) f();
  });
}

export function ouvirCamera(f: Ouvinte) {
  ouvintesDaCamera.add(f);
  return () => {
    ouvintesDaCamera.delete(f);
  };
}

// ---- limite de zoom pelos corpos grandes na vista ----
interface Medida {
  /** caixa do corpo na tela (px CSS do cliente) */
  caixa: { x0: number; y0: number; x1: number; y1: number };
  /** o zoom absoluto em que o corpo chega ao lado máximo dele */
  zoomLimite: number;
}
const medidas = new Map<string, Medida>();

/** Cada corpo com pirâmide se mede a cada aviso de câmera; quem não pesa no limite (superfície, planeta que vira superfície) não se registra. */
export function registrarMedida(id: string, caixa: Medida['caixa'], ladoPx: number, zMax: number) {
  if (!(ladoPx > 0)) return;
  medidas.set(id, { caixa, zoomLimite: zoomAtual * (ladoMaximo(zMax) / ladoPx) });
}
export const esquecerMedida = (id: string) => void medidas.delete(id);

/**
 * O maior zoom absoluto permitido pelos corpos grandes na vista (os que cruzam o palco e já ocupam `grande` do menor lado
 * dele: o zoom sob o ponteiro cresce qualquer um, não só o do meio); Infinity se nenhum segura. Nunca abaixo do zoom atual:
 * o limite só impede de aproximar mais, não empurra para trás.
 */
export function limiteDaVista(palco: { x: number; y: number; w: number; h: number }, grande = 0.15): number {
  const minimo = Math.min(palco.w, palco.h) * grande;
  let limite = Infinity;
  for (const m of medidas.values()) {
    const c = m.caixa;
    if (c.x1 < palco.x || c.x0 > palco.x + palco.w || c.y1 < palco.y || c.y0 > palco.y + palco.h) continue;
    if (Math.max(c.x1 - c.x0, c.y1 - c.y0) < minimo) continue;
    limite = Math.min(limite, m.zoomLimite);
  }
  return Math.max(limite, zoomAtual);
}
