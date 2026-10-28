// Comandos secretos de carga (como os golpes do Vega do jogo) e o voo do Barcelona.
// Carregado sob demanda pelo VegaProvider: não entra na carga inicial.

import type { Segredo } from './tipos';

export const CARGA_MS = 2000;
export const JANELA_DE_SOLTURA_MS = 500;

const PARES: Record<string, { volta: string; segredo: Segredo }> = {
  ArrowLeft: { volta: 'ArrowRight', segredo: 'rolling' },
  ArrowDown: { volta: 'ArrowUp', segredo: 'barcelona' },
};

export interface EstadoDaCarga {
  tecla: string | null; // tecla de carga segurada
  desde: number;
  soltouEm: number | null; // a carga vale por um instante depois de soltar
  carregada: boolean;
}

export const CARGA_VAZIA: EstadoDaCarga = { tecla: null, desde: 0, soltouEm: null, carregada: false };

export interface Tecla {
  tipo: 'down' | 'up';
  tecla: string;
  t: number;
  repeticao?: boolean;
}

// Função pura: recebe o estado e uma tecla; devolve o novo estado e, se for o caso, o segredo disparado.
export function processarTecla(estado: EstadoDaCarga, tecla: Tecla): { estado: EstadoDaCarga; segredo: Segredo | null } {
  const par = estado.tecla ? PARES[estado.tecla] : null;
  if (tecla.tipo === 'down') {
    if (par && tecla.tecla === par.volta) {
      const segurouAte = estado.soltouEm ?? tecla.t;
      const carregou = segurouAte - estado.desde >= CARGA_MS;
      const dentroDaJanela = estado.soltouEm === null || tecla.t - estado.soltouEm <= JANELA_DE_SOLTURA_MS;
      if (carregou && dentroDaJanela) return { estado: CARGA_VAZIA, segredo: par.segredo };
      return { estado: CARGA_VAZIA, segredo: null };
    }
    if (PARES[tecla.tecla]) {
      if (tecla.repeticao && estado.tecla === tecla.tecla) return { estado, segredo: null };
      return { estado: { tecla: tecla.tecla, desde: tecla.t, soltouEm: null, carregada: false }, segredo: null };
    }
    return { estado: CARGA_VAZIA, segredo: null };
  }
  if (estado.tecla === tecla.tecla && estado.soltouEm === null) {
    return { estado: { ...estado, soltouEm: tecla.t, carregada: tecla.t - estado.desde >= CARGA_MS }, segredo: null };
  }
  return { estado, segredo: null };
}

// Gesto no celular: toque longo de 2 s e deslizar para o lado (rolling) ou para cima (barcelona).
export function segredoDoGesto(duracaoMs: number, dx: number, dy: number): Segredo | null {
  if (duracaoMs < CARGA_MS) return null;
  if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) return 'rolling';
  if (dy <= -40 && Math.abs(dy) >= Math.abs(dx)) return 'barcelona';
  return null;
}

function campoDeTexto(alvo: EventTarget | null): boolean {
  if (!(alvo instanceof HTMLElement)) return false;
  return alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName);
}

export function ligarComandosSecretos(alSegredo: (segredo: Segredo) => void): () => void {
  let estado = CARGA_VAZIA;
  const tratar = (tipo: 'down' | 'up') => (e: KeyboardEvent) => {
    if (campoDeTexto(e.target)) return;
    const r = processarTecla(estado, { tipo, tecla: e.key, t: performance.now(), repeticao: e.repeat });
    estado = r.estado;
    if (r.segredo) alSegredo(r.segredo);
  };
  const baixa = tratar('down');
  const sobe = tratar('up');
  window.addEventListener('keydown', baixa);
  window.addEventListener('keyup', sobe);
  return () => {
    window.removeEventListener('keydown', baixa);
    window.removeEventListener('keyup', sobe);
  };
}

export function ligarGestoDeCarga(elemento: HTMLElement, alSegredo: (segredo: Segredo) => void): () => void {
  let inicio: { t: number; x: number; y: number } | null = null;
  const desce = (e: PointerEvent) => {
    inicio = { t: performance.now(), x: e.clientX, y: e.clientY };
  };
  const solta = (e: PointerEvent) => {
    if (!inicio) return;
    const segredo = segredoDoGesto(performance.now() - inicio.t, e.clientX - inicio.x, e.clientY - inicio.y);
    inicio = null;
    if (segredo) alSegredo(segredo);
  };
  const cancela = () => {
    inicio = null;
  };
  elemento.addEventListener('pointerdown', desce);
  elemento.addEventListener('pointerup', solta);
  elemento.addEventListener('pointercancel', cancela);
  return () => {
    elemento.removeEventListener('pointerdown', desce);
    elemento.removeEventListener('pointerup', solta);
    elemento.removeEventListener('pointercancel', cancela);
  };
}

// O item mais urgente da tela: a tela marca com data-vega-urgente="<número>" (maior = mais urgente).
export function itemMaisUrgente(raiz: ParentNode = document): HTMLElement | null {
  let melhor: HTMLElement | null = null;
  let nota = Number.NEGATIVE_INFINITY;
  raiz.querySelectorAll<HTMLElement>('[data-vega-urgente]').forEach((el) => {
    const valor = Number(el.dataset.vegaUrgente ?? '0');
    if (valor > nota) {
      nota = valor;
      melhor = el;
    }
  });
  return melhor;
}

const GARRA_SVG =
  '<svg viewBox="0 0 120 120" width="56" height="56" aria-hidden="true"><g transform="translate(60 60)" fill="var(--vega-cor, #B1AAE4)">' +
  [-23, 0, 23]
    .map((x) => `<rect x="-42" y="-4" width="84" height="8" rx="4" transform="translate(${x} 0) rotate(-62)"/>`)
    .join('') +
  '</g></svg>';

// Flying Barcelona Attack: a garra salta até a borda de cima e mergulha no item; o item fica destacado.
export function voarAte(alvo: HTMLElement, reduzido: boolean): void {
  const destacar = () => {
    alvo.setAttribute('data-vega-destacado', '');
    alvo.scrollIntoView({ block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' });
    window.setTimeout(() => alvo.removeAttribute('data-vega-destacado'), 2400);
  };
  if (reduzido || typeof alvo.animate !== 'function') {
    destacar();
    return;
  }
  const caixa = alvo.getBoundingClientRect();
  const garra = document.createElement('div');
  garra.className = 'vega-voo';
  garra.setAttribute('aria-hidden', 'true');
  garra.innerHTML = GARRA_SVG;
  document.body.appendChild(garra);
  const x0 = Math.max(16, caixa.left - 140);
  const x1 = caixa.left + caixa.width / 2 - 28;
  const y1 = caixa.top + caixa.height / 2 - 28;
  const voo = garra.animate(
    [
      { transform: `translate(${x0}px, ${window.innerHeight}px) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${x0}px, 8px) rotate(-20deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) rotate(200deg)`, opacity: 1, offset: 0.9 },
      { transform: `translate(${x1}px, ${y1}px) rotate(200deg) scale(0.6)`, opacity: 0 },
    ],
    { duration: 1100, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  );
  voo.onfinish = () => {
    garra.remove();
    destacar();
  };
}
