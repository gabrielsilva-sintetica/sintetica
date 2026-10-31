// O efeito de dobra (hiperespaço): estrelas em fuga a partir do centro, rastros que esticam com a velocidade, anéis de túnel,
// clarão no salto e, se existirem, as peças de arte (túnel e moldura, com alfa) por cima. Canvas 2D, sem biblioteca:
// 60 fps no celular médio (menos estrelas, resolução limitada). O tempo é da cena: `desenhar(t, v, luz)`.

export interface CorRGB {
  0: number;
  1: number;
  2: number;
}

export interface OpcoesDaDobra {
  de: CorRGB;
  para: CorRGB;
  estrelas?: number;
  tunel?: HTMLImageElement | null;
  moldura?: HTMLImageElement | null;
}

interface Estrela {
  a: number; // ângulo
  z: number; // profundidade 0..1 (1 = longe)
  m: number; // matiz: 0 = cor de origem, 1 = cor de destino
  w: number; // espessura
}

const mistura = (a: CorRGB, b: CorRGB, k: number) =>
  [0, 1, 2].map((i) => Math.round(a[i as 0 | 1 | 2] + (b[i as 0 | 1 | 2] - a[i as 0 | 1 | 2]) * k)) as [number, number, number];

export const IMAGEM_ANEL_DE_CHEGADA = '/painel/universo/chegada-anel.webp';

let anelChegadaPadrao: HTMLImageElement | null = null;

function obterAnelChegada(): HTMLImageElement | null {
  if (anelChegadaPadrao) return anelChegadaPadrao;
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.src = IMAGEM_ANEL_DE_CHEGADA;
  anelChegadaPadrao = img;
  return img;
}

export class Dobra {
  private ctx: CanvasRenderingContext2D;
  private estrelas: Estrela[] = [];
  private w = 0;
  private h = 0;
  private giro = 0;
  private ultimo = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private o: OpcoesDaDobra,
  ) {
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) throw new Error('sem canvas 2d');
    this.ctx = ctx;
    const n = o.estrelas ?? 360;
    for (let i = 0; i < n; i++) this.estrelas.push(this.nova(true));
    obterAnelChegada();
  }

  private nova(inicial = false): Estrela {
    return { a: Math.random() * Math.PI * 2, z: inicial ? Math.random() : 0.9 + Math.random() * 0.1, m: Math.random(), w: 0.6 + Math.random() * 1.6 };
  }

  ajustar(largura: number, altura: number, dpr: number): void {
    this.w = largura;
    this.h = altura;
    this.canvas.width = Math.round(largura * dpr);
    this.canvas.height = Math.round(altura * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * @param agora ms
   * @param v velocidade 0..1 (0 parado, 1 dobra total)
   * @param progresso 0..1 do trajeto (mistura a cor de origem na de destino)
   * @param clarao 0..1 brilho do salto
   */
  desenhar(agora: number, v: number, progresso: number, clarao: number): void {
    const { ctx, w, h } = this;
    const dt = this.ultimo ? Math.min(0.05, (agora - this.ultimo) / 1000) : 0.016;
    this.ultimo = agora;
    const cx = w / 2;
    const cy = h / 2;
    const raio = Math.hypot(cx, cy);
    const luz = mistura(this.o.de, this.o.para, progresso);
    ctx.clearRect(0, 0, w, h);

    // fundo: escuro com luz de túnel no centro
    ctx.globalCompositeOperation = 'source-over';
    const fundo = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio);
    fundo.addColorStop(0, `rgba(${luz[0]},${luz[1]},${luz[2]},${0.1 + v * 0.3})`);
    fundo.addColorStop(0.35, 'rgba(6,5,14,0.82)');
    fundo.addColorStop(1, 'rgba(2,2,6,0.97)');
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    this.giro += dt * (0.1 + v * 0.5);

    // peça de arte do túnel (opcional): gira devagar e cresce com a velocidade
    if (this.o.tunel?.complete && this.o.tunel.naturalWidth) {
      const lado = raio * 2.3 * (0.75 + v * 0.55);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.giro);
      ctx.globalAlpha = Math.min(1, 0.25 + v * 0.75);
      ctx.drawImage(this.o.tunel, -lado / 2, -lado / 2, lado, lado);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // anéis do túnel: expandem do centro, mais rápidos com v
    const aneis = 7;
    for (let i = 0; i < aneis; i++) {
      const fase = (this.giro * 0.9 + i / aneis) % 1;
      const r = Math.pow(fase, 2.2) * raio * 1.25;
      ctx.strokeStyle = `rgba(${luz[0]},${luz[1]},${luz[2]},${(1 - fase) * 0.22 * v})`;
      ctx.lineWidth = 1 + fase * 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // estrelas: o rastro vai da posição anterior à atual
    const vel = 0.004 + v * v * 0.07;
    for (const e of this.estrelas) {
      const z0 = e.z;
      e.z -= vel * (0.6 + e.w * 0.3) * (dt * 60);
      if (e.z <= 0.01) Object.assign(e, this.nova());
      const p1 = 1 / Math.max(e.z, 0.012);
      const p0 = 1 / Math.max(Math.min(z0 + vel * 0.2 * (1 + v * 5), 1.2), 0.012);
      const r1 = Math.min(p1 * 4, raio * 1.6);
      const r0 = Math.min(p0 * 4, raio * 1.6);
      const cos = Math.cos(e.a + this.giro * 0.15);
      const sin = Math.sin(e.a + this.giro * 0.15);
      const c = mistura(this.o.de, this.o.para, Math.min(1, Math.max(0, progresso * 0.7 + e.m * 0.3)));
      const brilho = Math.min(1, (1 - e.z) * 1.3);
      ctx.strokeStyle = `rgba(${Math.min(255, c[0] + 90)},${Math.min(255, c[1] + 90)},${Math.min(255, c[2] + 90)},${brilho * (0.35 + v * 0.65)})`;
      ctx.lineWidth = e.w * (0.7 + (1 - e.z) * 1.6);
      ctx.beginPath();
      ctx.moveTo(cx + cos * r0, cy + sin * r0);
      ctx.lineTo(cx + cos * r1, cy + sin * r1);
      ctx.stroke();
    }

    // clarão do salto
    if (clarao > 0.01) {
      const f = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio * (0.35 + clarao * 0.8));
      f.addColorStop(0, `rgba(255,255,255,${clarao * 0.9})`);
      f.addColorStop(0.3, `rgba(${luz[0]},${luz[1]},${luz[2]},${clarao * 0.55})`);
      f.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = f;
      ctx.fillRect(0, 0, w, h);
    }

    // moldura (opcional): cantos de cabine, sobre tudo
    if (this.o.moldura?.complete && this.o.moldura.naturalWidth) {
      ctx.globalAlpha = Math.min(1, 0.2 + v);
      ctx.globalCompositeOperation = 'source-over';
      if (h > w) {
        // tela em pé: a moldura (16:9) gira um quarto de volta para os cantos continuarem nos cantos
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(this.o.moldura, -h / 2, -w / 2, h, w);
        ctx.restore();
      } else ctx.drawImage(this.o.moldura, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

/** O corpo viajante, desenhado por cima do véu: esfera de luz (ou a peça com alfa) com brilho, rastro em direção ao centro e o anel de chegada que se fecha sobre o corpo quando `alfa` cai. */
export function pintarCorpo(
  canvas: HTMLCanvasElement,
  c: {
    x: number;
    y: number;
    r: number;
    cor: [number, number, number];
    alfa: number;
    imagem?: HTMLImageElement | null;
    anel?: HTMLImageElement | null;
    rastro?: { x: number; y: number };
  },
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = canvas.width / Math.max(1, canvas.clientWidth);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  if (c.alfa <= 0.01) return;
  const [r, g, b] = c.cor;
  ctx.globalAlpha = c.alfa;
  ctx.globalCompositeOperation = 'lighter';
  if (c.rastro) {
    const l = ctx.createLinearGradient(c.x, c.y, c.rastro.x, c.rastro.y);
    l.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
    l.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.strokeStyle = l;
    ctx.lineWidth = c.r * 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.rastro.x, c.rastro.y);
    ctx.stroke();
  }
  const halo = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 3);
  halo.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
  halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (c.imagem?.complete && c.imagem.naturalWidth) {
    ctx.drawImage(c.imagem, c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
  } else {
    const n = ctx.createRadialGradient(c.x - c.r * 0.3, c.y - c.r * 0.3, 0, c.x, c.y, c.r);
    n.addColorStop(0, '#ffffff');
    n.addColorStop(0.45, `rgb(${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)})`);
    n.addColorStop(1, `rgb(${r},${g},${b})`);
    ctx.fillStyle = n;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (c.alfa < 1) {
    const raioAnel = c.r * (1.15 + 1.35 * c.alfa);
    const anel = c.anel !== undefined ? c.anel : obterAnelChegada();
    ctx.globalCompositeOperation = 'lighter';
    if (anel?.complete && anel.naturalWidth) {
      ctx.drawImage(anel, c.x - raioAnel, c.y - raioAnel, raioAnel * 2, raioAnel * 2);
    } else {
      ctx.strokeStyle = `rgba(${Math.min(255, r + 90)},${Math.min(255, g + 90)},${Math.min(255, b + 90)},${c.alfa})`;
      ctx.lineWidth = Math.max(1.5, c.r * 0.14 * c.alfa);
      ctx.beginPath();
      ctx.arc(c.x, c.y, raioAnel, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
}
