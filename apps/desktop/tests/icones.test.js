'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const raiz = path.resolve(__dirname, '..');

function lerPngRGBA(buf) {
  const assinatura = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual(buf.subarray(0, 8), assinatura, 'assinatura PNG válida');

  let pos = 8;
  let largura = 0;
  let altura = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idats = [];

  while (pos < buf.length) {
    const tam = buf.readUInt32BE(pos);
    const tipo = buf.subarray(pos + 4, pos + 8).toString('ascii');
    const dados = buf.subarray(pos + 8, pos + 8 + tam);
    if (tipo === 'IHDR') {
      largura = dados.readUInt32BE(0);
      altura = dados.readUInt32BE(4);
      bitDepth = dados[8];
      colorType = dados[9];
    } else if (tipo === 'IDAT') {
      idats.push(dados);
    } else if (tipo === 'IEND') {
      break;
    }
    pos += 12 + tam;
  }

  assert.equal(bitDepth, 8, '8 bits por canal');
  assert.equal(colorType, 6, 'RGBA (colorType 6 com canal alfa)');

  const descompactado = zlib.inflateSync(Buffer.concat(idats));
  const stride = largura * 4;
  const rgba = Buffer.alloc(largura * altura * 4);
  for (let y = 0; y < altura; y++) {
    const filtro = descompactado[y * (stride + 1)];
    assert.equal(filtro, 0, 'filtro PNG None');
    descompactado.copy(rgba, y * stride, y * (stride + 1) + 1, (y + 1) * (stride + 1));
  }

  const pixel = (x, y) => {
    const idx = (y * largura + x) * 4;
    return [rgba[idx], rgba[idx + 1], rgba[idx + 2], rgba[idx + 3]];
  };

  return { largura, altura, rgba, pixel };
}

test('build/icon.png e src/assets/icone.png estão em 256x256 RGBA com cantos transparentes e marca Sintetica', () => {
  for (const rel of ['build/icon.png', 'src/assets/icone.png']) {
    const buf = fs.readFileSync(path.join(raiz, rel));
    const png = lerPngRGBA(buf);
    assert.equal(png.largura, 256, `${rel} largura 256`);
    assert.equal(png.altura, 256, `${rel} altura 256`);

    // Cantos externos ao squircle totalmente transparentes (evita fundo opaco quadrado)
    for (const [cx, cy] of [[0, 0], [255, 0], [0, 255], [255, 255], [8, 8], [247, 247]]) {
      const [, , , a] = png.pixel(cx, cy);
      assert.equal(a, 0, `${rel} canto (${cx},${cy}) transparente`);
    }

    // Centro do ícone opaco (corpo de vidro escuro + haste central roxa)
    const [rCentro, gCentro, bCentro, aCentro] = png.pixel(128, 160);
    assert.equal(aCentro, 255, `${rel} centro opaco`);
    assert.ok(bCentro > gCentro && rCentro > 120, `${rel} haste central roxa/lilás`);

    // Barra superior horizontal branca (#F4F3F0 / #FFFFFF) em y ≈ 56 (0.221 * 256)
    const [rTopo, gTopo, bTopo, aTopo] = png.pixel(128, 56);
    assert.equal(aTopo, 255);
    assert.ok(rTopo > 235 && gTopo > 235 && bTopo > 235, `${rel} barra superior branca: rgb(${rTopo},${gTopo},${bTopo})`);
  }
});

test('build/icon.ico é multi-tamanho (16, 24, 32, 48, 64, 128, 256 px) e legível em 16 px na bandeja', () => {
  const ico = fs.readFileSync(path.join(raiz, 'build/icon.ico'));
  assert.equal(ico.readUInt16LE(0), 0, 'ICO reservado = 0');
  assert.equal(ico.readUInt16LE(2), 1, 'ICO tipo = 1');
  const qtd = ico.readUInt16LE(4);
  assert.equal(qtd, 7, 'ICO contém 7 resoluções');

  const esperados = [16, 24, 32, 48, 64, 128, 256];
  const camadas = new Map();

  for (let i = 0; i < qtd; i++) {
    const base = 6 + i * 16;
    const w = ico[base] === 0 ? 256 : ico[base];
    const h = ico[base + 1] === 0 ? 256 : ico[base + 1];
    const bpp = ico.readUInt16LE(base + 6);
    const tam = ico.readUInt32LE(base + 8);
    const offset = ico.readUInt32LE(base + 12);

    assert.equal(w, esperados[i]);
    assert.equal(h, esperados[i]);
    assert.equal(bpp, 32);

    const png = lerPngRGBA(ico.subarray(offset, offset + tam));
    assert.equal(png.largura, w);
    assert.equal(png.altura, h);
    camadas.set(w, png);
  }

  // Conferência de legibilidade em 16x16 (bandeja do Windows):
  // cantos transparentes, barra superior branca nítida na linha y=3, respiro escuro na linha y=4 e haste roxa em x=8
  const icone16 = camadas.get(16);
  assert.equal(icone16.pixel(0, 0)[3], 0, '16x16 canto transparente');
  assert.equal(icone16.pixel(15, 15)[3], 0, '16x16 canto inferior transparente');

  const [rBarra, gBarra, bBarra, aBarra] = icone16.pixel(8, 3);
  assert.equal(aBarra, 255);
  assert.ok(rBarra > 220 && gBarra > 220 && bBarra > 220, `16x16 barra superior nítida: rgb(${rBarra},${gBarra},${bBarra})`);

  const [rVao, gVao, , aVao] = icone16.pixel(8, 4);
  assert.equal(aVao, 255);
  assert.ok(rVao < 80 && gVao < 50, `16x16 respiro de vidro escuro entre barra e pernas: rgb(${rVao},${gVao})`);

  const [rEixo, gEixo, bEixo, aEixo] = icone16.pixel(8, 10);
  assert.equal(aEixo, 255);
  assert.ok(bEixo > 180 && bEixo > gEixo && rEixo > 110, `16x16 haste central roxa visível: rgb(${rEixo},${gEixo},${bEixo})`);
});
