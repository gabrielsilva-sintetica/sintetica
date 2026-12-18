// Gera os derivados web de apps/lps/public a partir das ampliações 4K APROVADAS (Real-ESRNet x4, Colab).
// Só recorta, reduz (Lanczos) e converte para WebP: nenhum passo generativo. Cada derivado é conferido contra a ampliação
// aprovada reduzida ao mesmo tamanho (PSNR de luma) e registrado com sha256 em derivados.json.
// Uso (na raiz da worktree do K2CON): NODE_PATH=$PWD/node_modules node <este arquivo>
const sharp = require("sharp"), fs = require("fs"), path = require("path"), crypto = require("crypto");

const RAIZ = "C:/dev/_painel_assets_originais/lps-gustavo-brasil/";
const P1 = RAIZ + "p1-fotos-reais/saida-colab/saida/";
const PANORAMA = RAIZ + "p0-piloto-carros/saida-colab/saida/carros-panorama-original__realesrnet-x4__3840.png";
const FUNDO = RAIZ + "p2-fundos/saida-colab/saida/fundo-montanha-gemini-v2__realesrnet-x4__3840.png";
const DEST = "apps/lps/public/";
const REGISTRO = RAIZ + "p3-aplicacao-lps/derivados.json";

const itens = [
  // Foto do parceiro (hero): mesmo recorte do preparar-imagens.cjs (left 640, 1280x795) a 2x no 4K.
  { rel: "parceiros/gustavo-brasil/foto.webp", src: P1 + "hero-gustavo__realesrnet-x4__3840.png", recorte: { left: 1280, top: 0, width: 2560, height: 1590 }, q: 82 },
  { rel: "lp/escritorio-k2con.webp", src: P1 + "escritorio-k2con__realesrnet-x4__3840.png", q: 80 },
  { rel: "lp/diferenciais-carros.webp", src: PANORAMA, q: 82 },
  ...Array.from({ length: 11 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return { rel: `lp/carrossel/foto-${n}.webp`, src: P1 + `carrossel-${n}__realesrnet-x4__3840.png`, largura: 1912, q: 82 };
  }),
  // Fundo decorativo (imagem sintética) sob véu grafite no hero.
  { rel: "lp/fundo-montanha.webp", src: FUNDO, largura: 2560, q: 72 },
];

const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
function psnr(a, b) { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } const m = s / a.length; return m === 0 ? 99 : 10 * Math.log10(255 * 255 / m); }

(async () => {
  const registro = [];
  for (const it of itens) {
    let base = sharp(it.src);
    if (it.recorte) base = base.extract(it.recorte);
    if (it.largura) base = base.resize({ width: it.largura, kernel: "lanczos3" });
    const destino = path.join(DEST, it.rel);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    const info = await base.removeAlpha().webp({ quality: it.q, effort: 6 }).toFile(destino);

    // Conferência: a ampliação aprovada, com o mesmo recorte e reduzida ao tamanho do derivado, contra o derivado.
    let ref = sharp(it.src);
    if (it.recorte) ref = ref.extract(it.recorte);
    const refBuf = await ref.removeAlpha().resize(info.width, info.height, { fit: "fill", kernel: "lanczos3" }).greyscale().raw().toBuffer();
    const derBuf = await sharp(destino).removeAlpha().greyscale().raw().toBuffer();
    const p = psnr(refBuf, derBuf);
    const linha = { arquivo: it.rel, origem_aprovada: path.basename(it.src), origem_sha256: sha(it.src), recorte: it.recorte || null, saida: [info.width, info.height], bytes: info.size, qualidade_webp: it.q, sha256: sha(destino), psnr_luma_vs_aprovada_db: Number(p.toFixed(2)) };
    registro.push(linha);
    console.log(it.rel.padEnd(40), `${info.width}x${info.height}`.padEnd(10), String(Math.round(info.size / 1024)).padStart(5) + " KB", "PSNR", p.toFixed(1));
  }
  fs.mkdirSync(path.dirname(REGISTRO), { recursive: true });
  fs.writeFileSync(REGISTRO, JSON.stringify(registro, null, 2));
  const total = registro.reduce((s, r) => s + r.bytes, 0);
  console.log("TOTAL", (total / 1048576).toFixed(2), "MB em", registro.length, "arquivos");
})();
