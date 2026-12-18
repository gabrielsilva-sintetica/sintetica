// Mede a fidelidade de um upscaling: o resultado é reduzido à grade do original e comparado (SSIM e PSNR no brilho).
// Uso: NODE_PATH=<raiz>/node_modules node fidelidade.cjs <original> <saida> <pasta_saida> [regioes.json]
// regioes.json: { "nome": [x, y, w, h] } em pixels do ORIGINAL. Gera medidas.json + pares lado a lado (original ampliado × resultado).
const sharp = require("sharp"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const [orig, saida, pasta, regArq] = process.argv.slice(2);
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");

async function luma(img, w, h) {
  const { data } = await img.clone().resize(w, h, { fit: "fill", kernel: "lanczos3" }).greyscale().raw().toBuffer({ resolveWithObject: true });
  return data;
}
function psnr(a, b) { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } const mse = s / a.length; return mse === 0 ? 99 : 10 * Math.log10(255 * 255 / mse); }
function ssim(a, b, w, h) { // blocos 8x8 sem sobreposição, constantes padrão
  const C1 = 6.5025, C2 = 58.5225; let soma = 0, n = 0;
  for (let y = 0; y + 8 <= h; y += 8) for (let x = 0; x + 8 <= w; x += 8) {
    let ma = 0, mb = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * w + x + i; ma += a[k]; mb += b[k]; } ma /= 64; mb /= 64;
    let va = 0, vb = 0, cv = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * w + x + i; const da = a[k] - ma, db = b[k] - mb; va += da * da; vb += db * db; cv += da * db; }
    va /= 63; vb /= 63; cv /= 63; soma += ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2)); n++;
  }
  return soma / n;
}
function recorte(buf, w, [x, y, rw, rh]) { const o = Buffer.alloc(rw * rh); for (let j = 0; j < rh; j++) buf.copy(o, j * rw, (y + j) * w + x, (y + j) * w + x + rw); return o; }
// hash perceptual (dHash 9x8) de um recorte em tons de cinza
async function dhash(rgbImg) { const { data } = await rgbImg.clone().resize(9, 8, { fit: "fill" }).greyscale().raw().toBuffer({ resolveWithObject: true }); let bits = ""; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += data[y * 9 + x] < data[y * 9 + x + 1] ? "1" : "0"; return bits; }
const hamming = (a, b) => [...a].filter((c, i) => c !== b[i]).length;

(async () => {
  fs.mkdirSync(pasta, { recursive: true });
  const mo = await sharp(orig).metadata(), ms = await sharp(saida).metadata();
  const W = mo.width, H = mo.height;
  const io = sharp(orig).removeAlpha(), is = sharp(saida).removeAlpha();
  const lo = await luma(io, W, H), ls = await luma(is, W, H);
  const medidas = { original: { arquivo: path.basename(orig), sha256: sha(orig), largura: W, altura: H }, saida: { arquivo: path.basename(saida), sha256: sha(saida), largura: ms.width, altura: ms.height, formato: ms.format },
    razaoAspecto: { original: +(W / H).toFixed(4), saida: +(ms.width / ms.height).toFixed(4) }, escala: +(ms.width / W).toFixed(3),
    comparacao: "saída reduzida (lanczos3, esticada) à grade do original; brilho", global: { ssim: +ssim(lo, ls, W, H).toFixed(4), psnr_db: +psnr(lo, ls).toFixed(2) }, regioes: {} };
  const regioes = regArq ? JSON.parse(fs.readFileSync(regArq, "utf8")) : {};
  for (const [nome, r] of Object.entries(regioes)) {
    const [x, y, rw, rh] = r;
    const a = recorte(lo, W, r), b = recorte(ls, W, r);
    const ro = await io.clone().extract({ left: x, top: y, width: rw, height: rh }).toBuffer();
    const sx = ms.width / W, sy = ms.height / H;
    const lx = Math.round(x * sx), ly = Math.round(y * sy); const rs = await is.clone().extract({ left: lx, top: ly, width: Math.min(Math.round(rw * sx), ms.width - lx), height: Math.min(Math.round(rh * sy), ms.height - ly) }).toBuffer();
    const ho = await dhash(sharp(ro)), hs = await dhash(sharp(rs));
    medidas.regioes[nome] = { caixa_original: r, ssim: +ssim(a, b, rw, rh).toFixed(4), psnr_db: +psnr(a, b).toFixed(2), dhash_distancia_bits_de_64: hamming(ho, hs) };
    // par lado a lado: original ampliado (lanczos, sem IA) à esquerda × resultado à direita, mesma altura de 600 px
    const alt = 600;
    const L = await sharp(ro).resize({ height: alt, kernel: "lanczos3" }).png().toBuffer(), R = await sharp(rs).resize({ height: alt, kernel: "lanczos3" }).png().toBuffer();
    const lw = (await sharp(L).metadata()).width, rw2 = (await sharp(R).metadata()).width;
    await sharp({ create: { width: lw + rw2 + 8, height: alt, channels: 3, background: "#ff00ff" } }).composite([{ input: L, left: 0, top: 0 }, { input: R, left: lw + 8, top: 0 }]).jpeg({ quality: 90 }).toFile(path.join(pasta, `par-${nome}.jpg`));
  }
  fs.writeFileSync(path.join(pasta, "medidas.json"), JSON.stringify(medidas, null, 2));
  console.log(JSON.stringify(medidas, null, 2));
})();
