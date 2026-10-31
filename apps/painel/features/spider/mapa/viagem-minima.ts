// A viagem do mapa do Spider para outra tela (a galáxia): um hiperespaço curto em canvas por cima de tudo, a navegação no
// meio do efeito e o desvanecer depois. É a versão mínima: o chat "Transições: software e videogame entre páginas"
// (docs/diario/execucoes/UNI-universo-visao-e-chats.md) entrega o efeito definitivo e o módulo `viajar` do painel; quando
// ele existir, este arquivo vira uma chamada a ele.
import { tocarSom } from '../../../lib/sons';

export function viajarParaAGalaxia(navegar: () => void, reduzir = false): void {
  tocarSom('hiperespaco');
  if (reduzir || typeof document === 'undefined') {
    navegar();
    return;
  }
  const canvas = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '9999', pointerEvents: 'none', background: 'transparent' });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    navegar();
    return;
  }
  ctx.scale(dpr, dpr);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cx = w / 2;
  const cy = h / 2;
  const raios = Array.from({ length: 220 }, (_, i) => ({ a: (i * 2.399963) % (Math.PI * 2), v: 0.35 + ((i * 53) % 100) / 100, d: ((i * 31) % 100) / 100 }));
  const inicio = performance.now();
  let navegou = false;
  const quadro = (agora: number) => {
    const t = (agora - inicio) / 1000; // 0 a 1,5 s
    ctx.clearRect(0, 0, w, h);
    const sobe = Math.min(1, t / 0.7);
    const sai = t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) / 0.6);
    ctx.fillStyle = `rgba(2,4,9,${0.9 * sobe * sai})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const r of raios) {
      const prog = (r.d + t * r.v * 1.4) % 1;
      const d0 = prog * Math.max(w, h) * 0.75 * (0.3 + sobe);
      const d1 = d0 + 12 + 340 * sobe * prog * prog;
      ctx.strokeStyle = `rgba(190,215,255,${(0.2 + 0.7 * prog) * sai})`;
      ctx.lineWidth = 0.8 + prog * 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(r.a) * d0, cy + Math.sin(r.a) * d0);
      ctx.lineTo(cx + Math.cos(r.a) * d1, cy + Math.sin(r.a) * d1);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (t >= 0.65 && !navegou) {
      navegou = true;
      navegar();
    }
    if (t < 1.5) requestAnimationFrame(quadro);
    else canvas.remove();
  };
  requestAnimationFrame(quadro);
}
