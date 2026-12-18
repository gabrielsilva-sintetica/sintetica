// Descobre o alinhamento entre original e saída (cobrir a tela: escala uniforme + corte vertical) e mede SSIM/PSNR já alinhado.
// Uso: NODE_PATH=<raiz>/node_modules node alinhar.cjs <original> <saida> [largura_comparacao=1584]
const sharp = require("sharp");
const [orig, saida, wc = "1584", regArq] = process.argv.slice(2); const W = Number(wc);
const REG = JSON.parse(require("fs").readFileSync(regArq, "utf8")); // caixas em pixels do ORIGINAL: [x,y,w,h]
function ssimBlocos(a, b, w, h, x0 = 0, y0 = 0, rw = w, rh = h) { const C1 = 6.5025, C2 = 58.5225; let s = 0, n = 0;
  for (let y = y0; y + 8 <= y0 + rh; y += 8) for (let x = x0; x + 8 <= x0 + rw; x += 8) { let ma = 0, mb = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * w + x + i; ma += a[k]; mb += b[k]; } ma /= 64; mb /= 64;
    let va = 0, vb = 0, cv = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * w + x + i; const da = a[k] - ma, db = b[k] - mb; va += da * da; vb += db * db; cv += da * db; }
    va /= 63; vb /= 63; cv /= 63; s += ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2)); n++; } return s / n; }
(async () => {
  const ms = await sharp(saida).metadata(), mo = await sharp(orig).metadata();
  const H = Math.round(ms.height * W / ms.width);
  const out = await sharp(saida).removeAlpha().resize(W, H, { kernel: "lanczos3" }).greyscale().raw().toBuffer();
  const Hc = Math.round(mo.height * W / mo.width); // altura do original coberto uniformemente na largura W
  const base = await sharp(orig).removeAlpha().resize(W, Hc, { kernel: "lanczos3" }).greyscale().raw().toBuffer();
  const res = { larguraComparacao: W, alturaSaida: H, alturaOriginalCoberto: Hc, sobraVertical: Hc - H, tentativas: [] };
  let melhor = null;
  for (let dy = 0; dy <= Math.max(0, Hc - H); dy++) { // recorta H linhas do original coberto a partir de dy
    const a = base.subarray(dy * W, (dy + H) * W); const s = ssimBlocos(a, out, W, H); res.tentativas.push([dy, +s.toFixed(4)]); if (!melhor || s > melhor.s) melhor = { dy, s, a: Buffer.from(a) }; }
  res.melhor = { dy: melhor.dy, ssim_global: +melhor.s.toFixed(4) };
  // regiões em pixels do original -> grade de comparação (largura W) -> grade recortada (menos dy linhas de cima)
  res.regioes = {}; const f = W / mo.width;
  for (const [n, [x, y, w, h]] of Object.entries(REG)) { const x0 = Math.max(0, Math.round(x * f)), y0 = Math.max(0, Math.round(y * f) - melhor.dy), rw = Math.min(Math.round(w * f), W - x0), rh = Math.min(Math.round(h * f), H - y0);
    res.regioes[n] = rw >= 16 && rh >= 16 ? +ssimBlocos(melhor.a, out, W, H, x0, y0, rw, rh).toFixed(4) : null; }
  // brilho médio e contraste (desvio) globais: detecta mudança de tom
  const stat = (b) => { let m = 0; for (const v of b) m += v; m /= b.length; let s = 0; for (const v of b) s += (v - m) ** 2; return { media: +m.toFixed(2), desvio: +Math.sqrt(s / b.length).toFixed(2) }; };
  res.tom = { original: stat(melhor.a), saida: stat(out) };
  console.log(JSON.stringify(res));
})();
