// Mapa de divergência (consistência de redução): a saída é reduzida à grade do ORIGINAL e comparada bloco a bloco (SSIM 8x8, brilho).
// Não precisa marcar rosto/carro/placa: qualquer região que mude aparece no mapa. Serve para foto com gente (rosto) e carro.
// Uso: NODE_PATH=<node_modules> node mapa.cjs <original> <saida> <pasta_medidas> [limiar=0.90] [controle]
//   controle (opcional): ampliação clássica (lanczos) do mesmo original, p/ razão de nitidez (energia de alta frequência).
// Gera: medidas.json, mapa.png (original escurecido; vermelho = blocos com SSIM < limiar), piores-N.png (recorte do original ampliado × saída).
const sharp = require("sharp"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const [orig, saida, pasta, limArg, controle] = process.argv.slice(2);
const LIM = Number(limArg || 0.9);
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");

function ssimMapa(a, b, w, h) { // blocos 8x8 sem sobreposição
  const C1 = 6.5025, C2 = 58.5225, bw = Math.floor(w / 8), bh = Math.floor(h / 8), m = new Float32Array(bw * bh);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    let ma = 0, mb = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (by * 8 + j) * w + bx * 8 + i; ma += a[k]; mb += b[k]; } ma /= 64; mb /= 64;
    let va = 0, vb = 0, cv = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (by * 8 + j) * w + bx * 8 + i; const da = a[k] - ma, db = b[k] - mb; va += da * da; vb += db * db; cv += da * db; }
    va /= 63; vb /= 63; cv /= 63; m[by * bw + bx] = ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2));
  }
  return { m, bw, bh };
}
const pct = (arr, p) => { const s = Float32Array.from(arr).sort(); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
function psnr(a, b) { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } const mse = s / a.length; return mse === 0 ? 99 : 10 * Math.log10(255 * 255 / mse); }
function lapVar(buf, w, h) { let n = 0, s = 0, s2 = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; const l = 4 * buf[k] - buf[k - 1] - buf[k + 1] - buf[k - w] - buf[k + w]; s += l; s2 += l * l; n++; } const mu = s / n; return s2 / n - mu * mu; }

(async () => {
  fs.mkdirSync(pasta, { recursive: true });
  const mo = await sharp(orig).metadata(), ms = await sharp(saida).metadata();
  const W = mo.width, H = mo.height;
  const a = await sharp(orig).removeAlpha().greyscale().raw().toBuffer();
  const red = await sharp(saida).removeAlpha().resize(W, H, { fit: "fill", kernel: "lanczos3" }).greyscale().raw().toBuffer();
  const { m, bw, bh } = ssimMapa(a, red, W, H);
  const media = m.reduce((x, y) => x + y, 0) / m.length;
  // pior região local: média do SSIM numa janela de 5x5 blocos (40x40 px do original)
  const J = 5; let piores = [];
  for (let by = 0; by + J <= bh; by++) for (let bx = 0; bx + J <= bw; bx++) { let s = 0; for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) s += m[(by + j) * bw + bx + i]; piores.push({ x: bx * 8, y: by * 8, ssim: s / (J * J) }); }
  piores.sort((p, q) => p.ssim - q.ssim);
  const escolhidos = []; for (const p of piores) { if (escolhidos.length >= 3) break; if (escolhidos.every((e) => Math.abs(e.x - p.x) > 120 || Math.abs(e.y - p.y) > 120)) escolhidos.push(p); }
  const abaixo = (t) => +(100 * [...m].filter((v) => v < t).length / m.length).toFixed(2);
  const res = {
    original: { arquivo: path.basename(orig), sha256: sha(orig), dim: [W, H] }, saida: { arquivo: path.basename(saida), sha256: sha(saida), dim: [ms.width, ms.height] },
    mesma_proporcao: Math.abs(ms.width / ms.height - W / H) < 0.005,
    ssim_global_blocos: +media.toFixed(4), psnr_luma_db: +psnr(a, red).toFixed(2),
    ssim_p1: +pct(m, 0.01).toFixed(4), ssim_p5: +pct(m, 0.05).toFixed(4), ssim_p50: +pct(m, 0.5).toFixed(4),
    blocos_abaixo_de: { "0.97": abaixo(0.97), "0.90": abaixo(0.9), "0.80": abaixo(0.8) },
    piores_regioes_40px: escolhidos.map((e) => ({ x: e.x, y: e.y, w: J * 8, h: J * 8, ssim: +e.ssim.toFixed(4) })),
    limiar_mapa: LIM,
  };
  // pele (rosto, mãos, braços): blocos 8x8 com >= 75% de pixels de cor de pele (YCbCr: Cb 77-127, Cr 133-173) NA ORIGINAL; mede só esses blocos
  { const rgb = await sharp(orig).removeAlpha().raw().toBuffer(); const idx = []; let se = 0, np = 0;
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { let c = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = ((by * 8 + j) * W + bx * 8 + i) * 3; const r = rgb[k], g = rgb[k + 1], b = rgb[k + 2];
        const Y = 0.299 * r + 0.587 * g + 0.114 * b, cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b; if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && Y > 40 && Y < 240) c++; }
      if (c >= 48) { idx.push(by * bw + bx); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (by * 8 + j) * W + bx * 8 + i; const d = a[k] - red[k]; se += d * d; np++; } } }
    const v = idx.map((q) => m[q]); res.pele = v.length < 20 ? { blocos: v.length, observacao: "pouca pele na foto" } : { _idx: idx, blocos: v.length, pct_da_imagem: +(100 * v.length / m.length).toFixed(2), ssim_medio: +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(4), ssim_p1: +pct(v, 0.01).toFixed(4), ssim_p5: +pct(v, 0.05).toFixed(4), ssim_min: +Math.min(...v).toFixed(4), abaixo_0_90_pct: +(100 * v.filter((x) => x < 0.9).length / v.length).toFixed(2), abaixo_0_97_pct: +(100 * v.filter((x) => x < 0.97).length / v.length).toFixed(2), psnr_luma_db: +(10 * Math.log10(255 * 255 / (se / np))).toFixed(2) }; }
  // brilho médio/contraste (mudança de tom)
  const stat = (b) => { let mu = 0; for (const v of b) mu += v; mu /= b.length; let s = 0; for (const v of b) s += (v - mu) ** 2; return { media: +mu.toFixed(2), desvio: +Math.sqrt(s / b.length).toFixed(2) }; };
  res.tom = { original: stat(a), saida_reduzida: stat(red) };
  // nitidez na grade da saída: energia de alta frequência da saída ÷ da ampliação clássica
  if (controle) { const g = (f) => sharp(f).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true }); const [o, c] = await Promise.all([g(saida), g(controle)]);
    res.razao_nitidez_vs_controle = +(lapVar(o.data, o.info.width, o.info.height) / lapVar(c.data, c.info.width, c.info.height)).toFixed(3); }
  // mapa
  const base = await sharp(orig).removeAlpha().modulate({ brightness: 0.55 }).raw().toBuffer(); const mapa = Buffer.from(base);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { if (m[by * bw + bx] >= LIM) continue; const f = Math.min(1, (LIM - m[by * bw + bx]) / 0.5 + 0.35);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = ((by * 8 + j) * W + bx * 8 + i) * 3; mapa[k] = Math.round(mapa[k] * (1 - f) + 255 * f); mapa[k + 1] = Math.round(mapa[k + 1] * (1 - f)); mapa[k + 2] = Math.round(mapa[k + 2] * (1 - f)); } }
  await sharp(mapa, { raw: { width: W, height: H, channels: 3 } }).png().toFile(path.join(pasta, "mapa.png"));
  // pares das piores regiões: original ampliado (lanczos) × saída, mesmo recorte
  const ex = ms.width / W;
  async function salvarPar(e, arq) { const mg = 24; const x0 = Math.max(0, e.x - mg), y0 = Math.max(0, e.y - mg), rw = Math.min(W - x0, J * 8 + 2 * mg), rh = Math.min(H - y0, J * 8 + 2 * mg);
    const so = await sharp(saida).extract({ left: Math.round(x0 * ex), top: Math.round(y0 * (ms.height / H)), width: Math.min(ms.width - Math.round(x0 * ex), Math.round(rw * ex)), height: Math.min(ms.height - Math.round(y0 * (ms.height / H)), Math.round(rh * ms.height / H)) }).resize({ width: 480, kernel: "nearest" }).png().toBuffer();
    const oo = await sharp(orig).removeAlpha().extract({ left: x0, top: y0, width: rw, height: rh }).resize({ width: 480, kernel: "lanczos3" }).png().toBuffer();
    const mo2 = await sharp(oo).metadata(), mo3 = await sharp(so).metadata();
    await sharp({ create: { width: 970, height: Math.max(mo2.height, mo3.height), channels: 3, background: "#fff" } }).composite([{ input: oo, left: 0, top: 0 }, { input: so, left: 490, top: 0 }]).png().toFile(path.join(pasta, arq)); }
  for (let n = 0; n < escolhidos.length; n++) await salvarPar(escolhidos[n], `pior-${n + 1}.png`);
  // piores janelas só de pele (>= 12 blocos de pele na janela de 5x5)
  if (res.pele && res.pele.blocos >= 20) { const ehPele = new Set(res.pele._idx); const jan = [];
    for (let by = 0; by + J <= bh; by++) for (let bx = 0; bx + J <= bw; bx++) { let s = 0, n = 0; for (let j = 0; j < J; j++) for (let i = 0; i < J; i++) { const q = (by + j) * bw + bx + i; if (ehPele.has(q)) { s += m[q]; n++; } } if (n >= 12) jan.push({ x: bx * 8, y: by * 8, ssim: s / n }); }
    jan.sort((p, q) => p.ssim - q.ssim); const esc2 = []; for (const p of jan) { if (esc2.length >= 2) break; if (esc2.every((e) => Math.abs(e.x - p.x) > 120 || Math.abs(e.y - p.y) > 120)) esc2.push(p); }
    res.pele_piores_janelas = esc2.map((e) => ({ x: e.x, y: e.y, ssim: +e.ssim.toFixed(4) })); for (let n = 0; n < esc2.length; n++) await salvarPar(esc2[n], `pele-${n + 1}.png`); }
  if (res.pele) delete res.pele._idx;
  fs.writeFileSync(path.join(pasta, "medidas.json"), JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res));
})();
