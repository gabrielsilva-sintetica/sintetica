// Gera as imagens otimizadas de apps/lps/public a partir do espelho do protótipo (secoes/k2con--lp-parceiro).
// Uso (na raiz da worktree): NODE_PATH=$PWD/node_modules node <este arquivo>
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const ORIGEM = "secoes/k2con--lp-parceiro/assets/img/k2con/";
const DESTINO = "apps/lps/public/";
const GRAFITE = "#252422";

async function salvar(pipeline, rel, opcoes = {}) {
  const destino = path.join(DESTINO, rel);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const info = await pipeline.webp({ quality: 80, effort: 5, ...opcoes }).toFile(destino);
  console.log(rel, `${info.width}x${info.height}`, Math.round(info.size / 1024) + " KB");
}

(async () => {
  // Foto do parceiro (hero): recorte do hero desktop sem o degradê grafite da esquerda.
  await salvar(sharp(ORIGEM + "Group-12707478680.webp").extract({ left: 640, top: 0, width: 1280, height: 795 }), "parceiros/gustavo-brasil/foto.webp");
  // Logo do parceiro (com transparência).
  await salvar(sharp(ORIGEM + "LOGO-GB.png"), "parceiros/gustavo-brasil/logo.webp", { quality: 92, alphaQuality: 100 });

  // Diferenciais: carros; esquerda já é escura (quase grafite) para o texto.
  await salvar(sharp(ORIGEM + "Group-1707E478678.webp").resize({ width: 1600 }), "lp/diferenciais-carros.webp");
  // Sobre a K2CON: escritório; transparência da esquerda assentada sobre o grafite.
  await salvar(sharp(ORIGEM + "1-2.png").flatten({ background: GRAFITE }), "lp/escritorio-k2con.webp");

  // Carrossel: tira a margem transparente e os cantos arredondados; ordem da LP real.
  const ordem = ["9", "", "10", "8", "7", "6", "5", "4", "3", "2", "1"];
  let n = 1;
  for (const sufixo of ordem) {
    const nome = sufixo === "" ? "fotos-lp-ac.2.0.png" : `fotos-lp-ac.2.0-${sufixo}.png`;
    await salvar(
      sharp(ORIGEM + nome).extract({ left: 52, top: 52, width: 956, height: 626 }).flatten({ background: "#ffffff" }),
      `lp/carrossel/foto-${String(n).padStart(2, "0")}.webp`,
      { quality: 78 },
    );
    n += 1;
  }
})();
