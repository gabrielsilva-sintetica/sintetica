// Par lado a lado de uma região (pixels do ORIGINAL): original ampliado (lanczos) × saída (nativa, ampliada sem suavizar para ver o pixel).
// Uso: NODE_PATH=<node_modules> node par-regiao.cjs <original> <saida> <x> <y> <w> <h> <saida.png> [largura_cada=480]
const sharp = require("sharp");
const [orig, saida, X, Y, Wd, Ht, destino, wc = "480"] = process.argv.slice(2);
(async () => {
  const mo = await sharp(orig).metadata(), ms = await sharp(saida).metadata(), f = ms.width / mo.width, g = ms.height / mo.height;
  const x = +X, y = +Y, w = Math.min(+Wd, mo.width - x), h = Math.min(+Ht, mo.height - y), C = +wc;
  const a = await sharp(orig).removeAlpha().extract({ left: x, top: y, width: w, height: h }).resize({ width: C, kernel: "lanczos3" }).png().toBuffer();
  const b = await sharp(saida).extract({ left: Math.round(x * f), top: Math.round(y * g), width: Math.round(w * f), height: Math.round(h * g) }).resize({ width: C, kernel: "lanczos3" }).png().toBuffer();
  const ha = (await sharp(a).metadata()).height, hb = (await sharp(b).metadata()).height;
  await sharp({ create: { width: 2 * C + 10, height: Math.max(ha, hb), channels: 3, background: "#fff" } }).composite([{ input: a, left: 0, top: 0 }, { input: b, left: C + 10, top: 0 }]).png().toFile(destino);
  console.log(destino);
})();
