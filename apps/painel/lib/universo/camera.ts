// Câmera compartilhada (motor do Universo): o mundo tem coordenadas próprias (1 unidade = 1 px no zoom 1) e a câmera diz qual ponto
// do mundo está no centro do palco e quanto ampliado. Usada pelo mapa do Spider, pela galáxia e pelo /universo. Conta pura, sem DOM.

export interface Camera {
  /** ponto do mundo no centro do palco */
  x: number;
  y: number;
  /** ampliação: 1 = tamanho do mundo; 0,08 mostra tudo de longe; 8 chega na tarefa */
  zoom: number;
}

export interface Ponto {
  x: number;
  y: number;
}

export interface Caixa {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const ZOOM_MIN = 0.025;
export const ZOOM_MAX = 14;

export const limitarZoom = (z: number, min = ZOOM_MIN, max = ZOOM_MAX) => Math.min(max, Math.max(min, z));

export function paraTela(c: Camera, p: Ponto, w: number, h: number): Ponto {
  return { x: (p.x - c.x) * c.zoom + w / 2, y: (p.y - c.y) * c.zoom + h / 2 };
}

export function paraMundo(c: Camera, p: Ponto, w: number, h: number): Ponto {
  return { x: (p.x - w / 2) / c.zoom + c.x, y: (p.y - h / 2) / c.zoom + c.y };
}

/** Amplia ou reduz mantendo o ponto da tela (o ponteiro) parado sobre o mesmo ponto do mundo. */
export function zoomEm(c: Camera, fator: number, ponteiro: Ponto, w: number, h: number, min = ZOOM_MIN, max = ZOOM_MAX): Camera {
  const zoom = limitarZoom(c.zoom * fator, min, max);
  if (zoom === c.zoom) return c;
  const antes = paraMundo(c, ponteiro, w, h);
  // depois do zoom o mesmo ponto do mundo tem de continuar sob o ponteiro
  return { zoom, x: antes.x - (ponteiro.x - w / 2) / zoom, y: antes.y - (ponteiro.y - h / 2) / zoom };
}

/** Arrasta: o deslocamento em pixels da tela vira deslocamento do mundo. */
export function arrastar(c: Camera, dx: number, dy: number): Camera {
  return { ...c, x: c.x - dx / c.zoom, y: c.y - dy / c.zoom };
}

/** A câmera que enquadra uma caixa do mundo no palco, com margem em pixels. */
export function enquadrar(caixa: Caixa, w: number, h: number, margem = 48, min = ZOOM_MIN, max = ZOOM_MAX): Camera {
  const cw = Math.max(1, caixa.x1 - caixa.x0);
  const ch = Math.max(1, caixa.y1 - caixa.y0);
  const zoom = limitarZoom(Math.min(Math.max(1, w - margem * 2) / cw, Math.max(1, h - margem * 2) / ch), min, max);
  return { x: (caixa.x0 + caixa.x1) / 2, y: (caixa.y0 + caixa.y1) / 2, zoom };
}

/** A caixa do mundo que o palco mostra agora (para não desenhar o que está fora). */
export function caixaVisivel(c: Camera, w: number, h: number, folga = 0): Caixa {
  const a = paraMundo(c, { x: -folga, y: -folga }, w, h);
  const b = paraMundo(c, { x: w + folga, y: h + folga }, w, h);
  return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
}

export const dentro = (caixa: Caixa, p: Ponto, raio = 0) => p.x + raio >= caixa.x0 && p.x - raio <= caixa.x1 && p.y + raio >= caixa.y0 && p.y - raio <= caixa.y1;

/** Passo suave da câmera até o alvo (ease exponencial; `dt` em segundos). Devolve a mesma câmera quando já chegou. */
export function aproximar(c: Camera, alvo: Camera, dt: number, rapidez = 6): Camera {
  const k = 1 - Math.exp(-rapidez * dt);
  const lz = Math.log(c.zoom) + (Math.log(alvo.zoom) - Math.log(c.zoom)) * k;
  const zoom = Math.exp(lz);
  const x = c.x + (alvo.x - c.x) * k;
  const y = c.y + (alvo.y - c.y) * k;
  if (Math.abs(alvo.x - x) * zoom < 0.2 && Math.abs(alvo.y - y) * zoom < 0.2 && Math.abs(Math.log(alvo.zoom / zoom)) < 0.002) return alvo;
  return { x, y, zoom };
}

/** Quanto do zoom está no "nível de detalhe" pedido: 0 abaixo de `de`, 1 acima de `ate`, rampa no meio (para as aparições suaves). */
export const rampa = (zoom: number, de: number, ate: number) => Math.min(1, Math.max(0, (zoom - de) / (ate - de)));
