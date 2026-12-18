// Prepara as entradas SEM PERDA (PNG RGB) das fotos reais da LP, com os mesmos recortes de apps/lps/scripts (preparar-imagens.cjs).
// Uso (na raiz da worktree): NODE_PATH=$PWD/node_modules node <este arquivo>
const sharp = require("sharp"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const ORIGEM = "secoes/k2con--lp-parceiro/assets/img/k2con/";
const DEST = "C:/dev/_painel_assets_originais/lps-gustavo-brasil/p1-fotos-reais/entrada/";
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
fs.mkdirSync(DEST, { recursive: true });
const itens = [];
async function gravar(nome, origem, pipe) {
  const destino = DEST + nome + ".png";
  const info = await pipe.removeAlpha().png({ compressionLevel: 6 }).toFile(destino);
  itens.push({ nome, origem: origem, origem_sha256: sha(ORIGEM + origem), entrada_sha256: sha(destino), dim: [info.width, info.height], bytes: info.size });
  console.log(nome, info.width + "x" + info.height);
}
(async () => {
  await gravar("hero-gustavo", "Group-12707478680.webp", sharp(ORIGEM + "Group-12707478680.webp"));
  await gravar("escritorio-k2con", "1-2.png", sharp(ORIGEM + "1-2.png").flatten({ background: "#252422" }));
  const ordem = ["9", "", "10", "8", "7", "6", "5", "4", "3", "2", "1"];
  let n = 1;
  for (const s of ordem) {
    const nome = s === "" ? "fotos-lp-ac.2.0.png" : `fotos-lp-ac.2.0-${s}.png`;
    await gravar(`carrossel-${String(n).padStart(2, "0")}`, nome, sharp(ORIGEM + nome).extract({ left: 52, top: 52, width: 956, height: 626 }).flatten({ background: "#ffffff" }));
    n++;
  }
  fs.writeFileSync(DEST + "../entradas.json", JSON.stringify(itens, null, 1));
})();
