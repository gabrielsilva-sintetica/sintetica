// Montagem de comparação: mesma região (em pixels do ORIGINAL) em cada versão, lado a lado, no tamanho nativo da saída.
// Uso: NODE_PATH=<node_modules> node montagem.cjs <pasta_saidas> <prefixo> <x> <y> <w> <h> <saida.png> <modelo1,modelo2,...> [colunas=2] [escala=1]
const sharp = require("sharp"), path = require("path");
const [pasta, pref, X, Y, Wd, Ht, destino, lista, cols = "2", esc = "1"] = process.argv.slice(2);
(async () => {
  const modelos = lista.split(","), n = modelos.length, C = Number(cols), L = Math.ceil(n / C), s = Number(esc);
  const x = Number(X) * 2, y = Number(Y) * 2, w = Number(Wd) * 2, h = Number(Ht) * 2;
  const cw = Math.round(w * s), ch = Math.round(h * s), gap = 8, tit = 22;
  const comp = [];
  for (let i = 0; i < n; i++) {
    const buf = await sharp(path.join(pasta, `${pref}__${modelos[i]}__3840.png`)).extract({ left: x, top: y, width: w, height: h }).resize({ width: cw, kernel: "lanczos3" }).png().toBuffer();
    const cx = (i % C) * (cw + gap), cy = Math.floor(i / C) * (ch + gap + tit) + tit;
    comp.push({ input: buf, left: cx, top: cy });
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${tit}"><rect width="100%" height="100%" fill="#222"/><text x="6" y="16" font-size="14" fill="#fff" font-family="sans-serif">${modelos[i]}</text></svg>`);
    comp.push({ input: svg, left: cx, top: cy - tit });
  }
  await sharp({ create: { width: C * cw + (C - 1) * gap, height: L * (ch + gap + tit), channels: 3, background: "#fff" } }).composite(comp).png().toFile(destino);
  console.log(destino);
})();
