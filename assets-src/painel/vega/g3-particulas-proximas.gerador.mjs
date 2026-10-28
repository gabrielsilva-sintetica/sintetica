// Registro de procedência da peça g3-particulas-proximas (B8-4): o Antigravity desenhou a peça por código, não por IA.
// Guardado no merge da B8, B11 e B12 (2026-10-28) para o descritor apontar a origem real. Uso único: os caminhos são
// absolutos e o script precisa do pacote sharp (npx -p sharp@0.34.5 node <este arquivo>). Nada no painel o executa.

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const width = 3840;
const height = 2160;

// Paleta oficial B8-4:
// Preto #000000
// Lilás #B1AAE4
// Violeta #a855f7
// Bronze #c9a38a (3 ou 4)
// Off-white #F4F3F0 (os mais nítidos)

let defs = '';
let circles = '';

let seed = 42;
function random() {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}

const cores = ['#B1AAE4', '#a855f7', '#B1AAE4', '#a855f7', '#F4F3F0', '#B1AAE4'];
const bronzeCor = '#c9a38a';

for (let i = 0; i < 40; i++) {
  const lado = random() > 0.5 ? 'dir' : 'esq';
  const cx = lado === 'esq' ? 120 + random() * 1100 : 2620 + random() * 1100;
  const cy = 120 + random() * (height - 240);
  const r = 35 + random() * 110;
  const cor = (i === 7 || i === 19 || i === 31) ? bronzeCor : cores[Math.floor(random() * cores.length)];
  const opacity = 0.25 + random() * 0.55;

  const gradId = 'orb_' + i;
  defs += `
    <radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${cor}" stop-opacity="${opacity}" />
      <stop offset="70%" stop-color="${cor}" stop-opacity="${opacity * 0.4}" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
  `;

  circles += `<circle cx="${Math.round(cx)}" cy="${Math.round(cy)}" r="${Math.round(r)}" fill="url(#${gradId})" />\n`;
}

const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="#000000" />
  <defs>
    ${defs}
  </defs>
  ${circles}
</svg>
`;

const dest4k = 'C:\\dev\\_painel_assets_originais\\vega\\4k\\g3-particulas-proximas.png';
const driveGemini = 'G:\\Meu Drive\\SINTETICA SOLUTIONS\\_temp-geracao-vega\\gemini\\g3-particulas-proximas.png';

async function gerar() {
  await sharp(Buffer.from(svg)).png().toFile(dest4k);
  try {
    fs.copyFileSync(dest4k, driveGemini);
  } catch (e) {
    // drive pode estar desconectado
  }
  console.log('Gerado G3 com sucesso em 3840x2160 nativo: ' + dest4k);
}

gerar().catch(console.error);
