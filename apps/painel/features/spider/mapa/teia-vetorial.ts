// A teia de fundo do mapa, em VETOR: raios e anéis que cedem para o centro (o Sol, a estação do Vega), com gotas de luz
// nos cruzamentos. É desenhada no canvas a cada quadro a partir da conta, então não tem resolução: nítida em qualquer zoom
// (ao aproximar, aparecem anéis intermediários; ao afastar, os anéis juntos se fundem). O mesmo desenho sai em SVG por
// `scripts/pecas/teia_vetor.mjs` (mesmas constantes) para uso fora do canvas.
import type { Camera } from './camera';
import { caixaVisivel } from './camera';

export const RAIOS = 36;
export const RAIO_INICIAL = 140;
export const RAZAO_DOS_ANEIS = 1.24;
export const CURVA_DO_ANEL = 0.034;
const GELO = '234,243,255';
const FRIO = '150,196,255';

/** Raio de cada anel (em unidades do mundo) até `ate`. */
export function aneis(ate: number): number[] {
  const r: number[] = [];
  for (let x = RAIO_INICIAL; x <= ate; x *= RAZAO_DOS_ANEIS) r.push(x);
  return r;
}

export function desenharTeiaVetorial(ctx: CanvasRenderingContext2D, cam: Camera, w: number, h: number, t: number, reduzir: boolean, centro: { x: number; y: number } = { x: 0, y: 0 }, forca = 1) {
  const z = cam.zoom;
  const cx = (centro.x - cam.x) * z + w / 2;
  const cy = (centro.y - cam.y) * z + h / 2;
  const visTotal = caixaVisivel(cam, w, h, 0);
  // a conta é feita com o centro da teia na origem: desloca a janela
  const vis = { x0: visTotal.x0 - centro.x, y0: visTotal.y0 - centro.y, x1: visTotal.x1 - centro.x, y1: visTotal.y1 - centro.y };
  // distância do centro do mundo ao ponto da tela mais perto e mais longe
  const nx = Math.max(vis.x0, Math.min(0, vis.x1));
  const ny = Math.max(vis.y0, Math.min(0, vis.y1));
  const dmin = Math.hypot(nx, ny);
  const dmax = Math.max(Math.hypot(vis.x0, vis.y0), Math.hypot(vis.x1, vis.y0), Math.hypot(vis.x0, vis.y1), Math.hypot(vis.x1, vis.y1));
  const lista = aneis(Math.max(dmax * 1.1, 600));
  // anéis demais por pixel viram mancha: pula alguns quando ficariam a menos de 14 px um do outro
  const passo = (r: number) => Math.max(1, Math.ceil(14 / ((RAZAO_DOS_ANEIS - 1) * r * z)));
  const brilho = (reduzir ? 1 : 0.85 + 0.15 * Math.sin(t * 0.5)) * forca;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  // raios
  const ponta = Math.max(dmax * 1.2, 800);
  const ini = Math.max(RAIO_INICIAL * 0.5, dmin * 0.7);
  for (let i = 0; i < RAIOS; i++) {
    const a = (i / RAIOS) * Math.PI * 2;
    const mestre = i % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * ini * z, cy + Math.sin(a) * ini * z);
    ctx.lineTo(cx + Math.cos(a) * ponta * z, cy + Math.sin(a) * ponta * z);
    ctx.strokeStyle = `rgba(${GELO},${(mestre ? 0.085 : 0.045) * brilho})`;
    ctx.lineWidth = mestre ? 1.3 : 0.8;
    ctx.stroke();
  }
  // anéis: cada lado é uma curva que cede para o centro
  for (let k = 0; k < lista.length; k++) {
    const r = lista[k]!;
    if (k % passo(r) !== 0) continue;
    if (r < dmin * 0.94 || r > dmax * 1.06) continue;
    const forte = Math.exp(-k / 14);
    const alfa = (0.045 + 0.085 * forte) * brilho;
    ctx.beginPath();
    for (let i = 0; i < RAIOS; i++) {
      const a0 = (i / RAIOS) * Math.PI * 2;
      const a1 = ((i + 1) / RAIOS) * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * r * z;
      const y0 = cy + Math.sin(a0) * r * z;
      const x1 = cx + Math.cos(a1) * r * z;
      const y1 = cy + Math.sin(a1) * r * z;
      const am = (a0 + a1) / 2;
      const rc = r * (1 - CURVA_DO_ANEL) / Math.cos(Math.PI / RAIOS);
      if (i === 0) ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx + Math.cos(am) * rc * z, cy + Math.sin(am) * rc * z, x1, y1);
    }
    ctx.strokeStyle = `rgba(${GELO},${alfa})`;
    ctx.lineWidth = 0.9 + forte * 0.7;
    ctx.stroke();
    if (z * r > 60 && alfa > 0.06) {
      ctx.strokeStyle = `rgba(${FRIO},${alfa * 0.22})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    // gotas de luz nos cruzamentos (só de perto; fora do quadro não se desenha)
    if (z >= 0.1 && k % 2 === 0) {
      ctx.fillStyle = `rgba(${GELO},${Math.min(0.5, alfa * 3.2)})`;
      for (let i = 0; i < RAIOS; i++) {
        const a = (i / RAIOS) * Math.PI * 2;
        const x = cx + Math.cos(a) * r * z;
        const y = cy + Math.sin(a) * r * z;
        if (x < -6 || y < -6 || x > w + 6 || y > h + 6) continue;
        ctx.beginPath();
        ctx.arc(x, y, Math.min(3.2, 1 + z * 0.5 + forte), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
