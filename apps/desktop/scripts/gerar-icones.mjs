// Gera os ícones do programa de Windows do Painel A2A em alta resolução (PNG 256 px e 512 px com alfa
// e .ico multi-tamanho 16, 24, 32, 48, 64, 128 e 256 px) a partir da geometria vetorial oficial da
// marca Sintetica (docs/marca/vega-monograma.svg), com vidro escuro (#030305), filete roxo chanfrado
// (#7C3AED -> #C084FC -> #E9D5FF) e ajuste óptico de espessura para leitura nítida em 16 px na bandeja.
// Zero dependências externas: usa apenas node:zlib e node:fs para rodar em qualquer ambiente (VPS, Docker, Colab).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..');

// Paleta oficial da marca Sintetica / Vega (docs/marca/README.md)
const CORES = {
  pretoVidro: [3, 3, 5],         // #030305
  vidroTopo: [14, 10, 28],       // #0E0A1C
  violeta: [124, 58, 237],       // #7C3AED
  roxoEixo: [168, 85, 247],      // #A855F7
  lilas: [192, 132, 252],        // #C084FC
  lavanda: [233, 213, 255],      // #E9D5FF
  corte: [177, 170, 228],        // #B1AAE4
  branco: [244, 243, 240],       // #F4F3F0
  brancoPuro: [255, 255, 255],   // #FFFFFF
};

// Coordenadas oficiais do monograma (espaço 1254x1254, centro em 627, 620)
// 0: barra superior (branca), 1: perna esquerda (branca), 2: perna direita (branca), 3: haste central (roxa)
const SEGMENTOS_BASE = [
  { a: [403.0, 394.0], b: [850.0, 394.0], tipo: 'branco' },
  { a: [573.2, 466.7], b: [374.8, 840.3], tipo: 'branco' },
  { a: [680.1, 467.1], b: [879.9, 839.9], tipo: 'branco' },
  { a: [627.0, 568.0], b: [627.0, 846.0], tipo: 'roxo' },
];

function clamp(v, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function mixCor(c1, c2, t) {
  return [
    mix(c1[0], c2[0], t),
    mix(c1[1], c2[1], t),
    mix(c1[2], c2[2], t),
  ];
}

// Distância assinada a um retângulo de cantos arredondados (squircle) centrado em (0.5, 0.5)
function sdfSquircle(u, v, meioLado, raioCanto) {
  const qx = Math.abs(u - 0.5) - (meioLado - raioCanto);
  const qy = Math.abs(v - 0.5) - (meioLado - raioCanto);
  const extX = Math.max(qx, 0);
  const extY = Math.max(qy, 0);
  const distExt = Math.hypot(extX, extY);
  const distInt = Math.min(Math.max(qx, qy), 0);
  return distExt + distInt - raioCanto;
}

// Distância a um segmento AB e posição paramétrica t em [0, 1]
function distSegmento(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1) : 0;
  const cx = ax + t * vx;
  const cy = ay + t * vy;
  return { dist: Math.hypot(px - cx, py - cy), t, cx, cy };
}

// Parâmetros ópticos conforme o tamanho final em pixels (garante nitidez em 16 px e riqueza em 256/512 px)
function parametrosOpticos(lado) {
  if (lado <= 16) {
    return {
      lado,
      margem: 0.02,
      raioCanto: 0.20,
      espessuraFilete: 0.062,
      escalaMonograma: 0.58,
      raioTracoBranco: 0.033,
      raioTracoRoxo: 0.052,
      intensidadeHalo: 0.24,
      supersample: 4,
    };
  }
  if (lado <= 24) {
    return {
      lado,
      margem: 0.035,
      raioCanto: 0.205,
      espessuraFilete: 0.046,
      escalaMonograma: 0.60,
      raioTracoBranco: 0.029,
      raioTracoRoxo: 0.033,
      intensidadeHalo: 0.28,
      supersample: 4,
    };
  }
  if (lado <= 32) {
    return {
      lado,
      margem: 0.048,
      raioCanto: 0.208,
      espessuraFilete: 0.038,
      escalaMonograma: 0.62,
      raioTracoBranco: 0.028,
      raioTracoRoxo: 0.031,
      intensidadeHalo: 0.36,
      supersample: 4,
    };
  }
  if (lado <= 48) {
    return {
      lado,
      margem: 0.056,
      raioCanto: 0.205,
      espessuraFilete: 0.030,
      escalaMonograma: 0.63,
      raioTracoBranco: 0.027,
      raioTracoRoxo: 0.029,
      intensidadeHalo: 0.44,
      supersample: 3,
    };
  }
  if (lado <= 64) {
    return {
      lado,
      margem: 0.06,
      raioCanto: 0.202,
      espessuraFilete: 0.026,
      escalaMonograma: 0.635,
      raioTracoBranco: 0.0265,
      raioTracoRoxo: 0.0285,
      intensidadeHalo: 0.48,
      supersample: 3,
    };
  }
  return {
    lado,
    margem: 0.0625,
    raioCanto: 0.20,
    espessuraFilete: 0.022,
    escalaMonograma: 0.635,
    raioTracoBranco: 0.026,
    raioTracoRoxo: 0.0275,
    intensidadeHalo: 0.55,
    supersample: lado >= 512 ? 2 : 3,
  };
}

function transformarSegmentos(params) {
  // Em 16x16 e 24x24, alinha as barras aos centros de pixel da grade para leitura perfeita na bandeja
  if (params.lado <= 16) {
    return [
      { tipo: 'branco', ax: 3.5 / 16, ay: 3.5 / 16, bx: 12.5 / 16, by: 3.5 / 16 },
      { tipo: 'branco', ax: 6.6 / 16, ay: 5.7 / 16, bx: 3.3 / 16, by: 12.6 / 16 },
      { tipo: 'branco', ax: 9.4 / 16, ay: 5.7 / 16, bx: 12.7 / 16, by: 12.6 / 16 },
      { tipo: 'roxo', ax: 8.0 / 16, ay: 7.4 / 16, bx: 8.0 / 16, by: 12.7 / 16 },
    ];
  }
  if (params.lado <= 24) {
    return [
      { tipo: 'branco', ax: 5.2 / 24, ay: 5.5 / 24, bx: 18.8 / 24, by: 5.5 / 24 },
      { tipo: 'branco', ax: 10.1 / 24, ay: 8.3 / 24, bx: 5.0 / 24, by: 18.8 / 24 },
      { tipo: 'branco', ax: 13.9 / 24, ay: 8.3 / 24, bx: 19.0 / 24, by: 18.8 / 24 },
      { tipo: 'roxo', ax: 12.0 / 24, ay: 10.8 / 24, bx: 12.0 / 24, by: 19.0 / 24 },
    ];
  }
  const alcance = 505 / params.escalaMonograma;
  return SEGMENTOS_BASE.map((s) => ({
    tipo: s.tipo,
    ax: 0.5 + (s.a[0] - 627) / alcance,
    ay: 0.505 + (s.a[1] - 620) / alcance,
    bx: 0.5 + (s.b[0] - 627) / alcance,
    by: 0.505 + (s.b[1] - 620) / alcance,
  }));
}

// Avalia a cor RGBA (0..255) de um ponto normalizado (u, v) em [0, 1]^2
function amostrarPonto(u, v, params, segmentos, aaLargura) {
  const meioLado = 0.5 - params.margem;
  const dBadge = sdfSquircle(u, v, meioLado, params.raioCanto);

  // Fora do squircle: totalmente transparente (alfa = 0, sem fundo opaco quadrado)
  if (dBadge > aaLargura) {
    return [0, 0, 0, 0];
  }
  const alfaBadge = 1 - smoothstep(-aaLargura, aaLargura, dBadge);
  const dIn = Math.max(0, -dBadge); // distância para dentro a partir da borda externa

  // 1. Corpo de vidro escuro obsidiana (#030305 -> #0E0A1C)
  const diagLuz = clamp(1 - ((u - 0.12) * 0.65 + (v - 0.10) * 0.75), 0, 1);
  let cor = mixCor(CORES.pretoVidro, CORES.vidroTopo, Math.pow(diagLuz, 1.35));

  // Reflexo especular curvo de lente de vidro no terço superior
  const curvaLente = (u - 0.32) * 0.55 + (v - 0.18) * 1.15;
  const brilhoLente = (1 - smoothstep(0.18, 0.42, curvaLente)) * smoothstep(0.0, 0.05, dIn);
  cor = mixCor(cor, CORES.corte, brilhoLente * 0.085);

  // Vinheta interna profunda junto ao sulco do filete
  const sulcoInterno = Math.exp(-Math.pow((dIn - params.espessuraFilete * 1.35) / 0.018, 2));
  cor = mixCor(cor, [1, 1, 3], sulcoInterno * 0.45);

  // 2. Distâncias aos 4 segmentos do monograma
  let minBranco = Infinity;
  let gradBrancoY = 0.5;
  let minRoxo = Infinity;
  let tRoxo = 0.5;

  for (const seg of segmentos) {
    const { dist, t, cy } = distSegmento(u, v, seg.ax, seg.ay, seg.bx, seg.by);
    if (seg.tipo === 'branco') {
      if (dist < minBranco) {
        minBranco = dist;
        gradBrancoY = cy;
      }
    } else {
      minRoxo = dist;
      tRoxo = t;
    }
  }

  // 3. Luz ambiente interna violeta (#7C3AED) irradiando do eixo roxo central e do monograma
  const glowRoxo = Math.exp(-minRoxo / 0.095) * params.intensidadeHalo;
  const glowBranco = Math.exp(-minBranco / 0.065) * (params.intensidadeHalo * 0.42);
  const glowCamera = Math.exp(-Math.hypot(u - 0.5, v - 0.58) / 0.28) * 0.22;
  cor = mixCor(cor, CORES.violeta, clamp(glowRoxo + glowBranco + glowCamera, 0, 0.68));
  cor = mixCor(cor, CORES.lilas, clamp(Math.exp(-minRoxo / 0.042) * params.intensidadeHalo * 0.35, 0, 0.45));

  // 4. Filete roxo chanfrado na borda do squircle (#7C3AED -> #C084FC -> #E9D5FF)
  const mascaraFilete = 1 - smoothstep(params.espessuraFilete - aaLargura * 0.9, params.espessuraFilete + aaLargura * 0.9, dIn);
  if (mascaraFilete > 0.001) {
    // Luz principal no topo-esquerdo e reflexo secundário na base-direita
    const nx = (u - 0.5) / meioLado;
    const ny = (v - 0.5) / meioLado;
    const luzTopoEsq = clamp((-nx * 0.72 - ny * 0.78 + 0.35) / 1.35, 0, 1);
    const luzBaseDir = clamp((nx * 0.65 + ny * 0.65 - 0.25) / 1.1, 0, 1) * 0.45;
    let corFilete = mixCor([68, 28, 138], CORES.violeta, clamp(luzTopoEsq + luzBaseDir + 0.25, 0, 1));
    corFilete = mixCor(corFilete, CORES.lilas, Math.pow(luzTopoEsq, 1.3) * 0.85);
    corFilete = mixCor(corFilete, CORES.lavanda, Math.pow(luzTopoEsq, 2.6) * 0.75);

    // Crista especular no centro do chanfro do filete
    const crista = Math.exp(-Math.pow((dIn - params.espessuraFilete * 0.45) / (params.espessuraFilete * 0.38), 2));
    corFilete = mixCor(corFilete, CORES.lavanda, crista * Math.pow(luzTopoEsq, 1.4) * 0.38);

    cor = mixCor(cor, corFilete, mascaraFilete);
  }

  // 5. Haste central roxa/lilás (#A855F7 -> #C084FC com núcleo luminoso #E9D5FF)
  const dTracoRoxo = minRoxo - params.raioTracoRoxo;
  if (dTracoRoxo < aaLargura) {
    const cobRoxo = 1 - smoothstep(-aaLargura, aaLargura, dTracoRoxo);
    const perfil = clamp(1 - minRoxo / params.raioTracoRoxo, 0, 1);
    let corHaste = mixCor(CORES.violeta, CORES.roxoEixo, 0.65);
    corHaste = mixCor(corHaste, CORES.lilas, (1 - tRoxo * 0.55) * 0.78);
    corHaste = mixCor(corHaste, CORES.lavanda, Math.pow(perfil, 1.7) * (0.65 - tRoxo * 0.25));
    cor = mixCor(cor, corHaste, cobRoxo);
  }

  // 6. Barra superior e pernas inclinadas em branco porcelana (#F4F3F0 -> #FFFFFF)
  const dTracoBranco = minBranco - params.raioTracoBranco;
  if (dTracoBranco < aaLargura) {
    const cobBranco = 1 - smoothstep(-aaLargura, aaLargura, dTracoBranco);
    const perfil = clamp(1 - minBranco / params.raioTracoBranco, 0, 1);
    const luzTopo = clamp(1 - (gradBrancoY - 0.28) * 0.9, 0, 1);
    let corBarra = mixCor(CORES.corte, CORES.branco, 0.82 + luzTopo * 0.18);
    corBarra = mixCor(corBarra, CORES.brancoPuro, Math.pow(perfil, 1.4) * 0.65);
    cor = mixCor(cor, corBarra, cobBranco);
  }

  return [
    Math.round(clamp(cor[0], 0, 255)),
    Math.round(clamp(cor[1], 0, 255)),
    Math.round(clamp(cor[2], 0, 255)),
    Math.round(clamp(alfaBadge * 255, 0, 255)),
  ];
}

export function renderizarIconeRGBA(lado) {
  const params = parametrosOpticos(lado);
  const segmentos = transformarSegmentos(params);
  const ss = params.supersample;
  const aaLargura = 0.65 / (lado * ss);
  const buffer = Buffer.alloc(lado * lado * 4);

  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < ss; sy++) {
        const v = (y + (sy + 0.5) / ss) / lado;
        for (let sx = 0; sx < ss; sx++) {
          const u = (x + (sx + 0.5) / ss) / lado;
          const [r, g, b, a] = amostrarPonto(u, v, params, segmentos, aaLargura);
          // Acumula pré-multiplicado pelo alfa para evitar franja escura na borda transparente
          const af = a / 255;
          rAcc += r * af;
          gAcc += g * af;
          bAcc += b * af;
          aAcc += a;
        }
      }

      const totalAmostras = ss * ss;
      const aFinal = Math.round(aAcc / totalAmostras);
      const idx = (y * lado + x) * 4;
      if (aFinal === 0) {
        buffer[idx] = 0;
        buffer[idx + 1] = 0;
        buffer[idx + 2] = 0;
        buffer[idx + 3] = 0;
      } else {
        const pesoAlfa = aAcc / 255;
        buffer[idx] = Math.round(clamp(rAcc / pesoAlfa, 0, 255));
        buffer[idx + 1] = Math.round(clamp(gAcc / pesoAlfa, 0, 255));
        buffer[idx + 2] = Math.round(clamp(bAcc / pesoAlfa, 0, 255));
        buffer[idx + 3] = aFinal;
      }
    }
  }

  return buffer;
}

// CRC32 padrão ISO 3309 para chunks PNG
const TABELA_CRC = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  TABELA_CRC[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = TABELA_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunkPng(tipo, dados) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(dados.length, 0);
  const tipoBuf = Buffer.from(tipo, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([tipoBuf, dados])), 0);
  return Buffer.concat([len, tipoBuf, dados, crcBuf]);
}

export function codificarPngRGBA(lado, rgbaBuffer) {
  const assinatura = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(lado, 0);
  ihdr.writeUInt32BE(lado, 4);
  ihdr[8] = 8; // 8 bits por canal
  ihdr[9] = 6; // RGBA (color type 6)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = lado * 4;
  const bruto = Buffer.alloc((stride + 1) * lado);
  for (let y = 0; y < lado; y++) {
    const offsetLinha = y * (stride + 1);
    bruto[offsetLinha] = 0; // filtro None
    rgbaBuffer.copy(bruto, offsetLinha + 1, y * stride, (y + 1) * stride);
  }

  const idat = deflateSync(bruto, { level: 9 });
  return Buffer.concat([
    assinatura,
    chunkPng('IHDR', ihdr),
    chunkPng('IDAT', idat),
    chunkPng('IEND', Buffer.alloc(0)),
  ]);
}

// Empacota vários PNGs RGBA num container .ico multi-tamanho padrão do Windows (Vista/10/11)
export function codificarIcoMultiTamanho(camadas) {
  const num = camadas.length;
  const cabecalho = Buffer.alloc(6);
  cabecalho.writeUInt16LE(0, 0);   // reservado
  cabecalho.writeUInt16LE(1, 2);   // tipo 1 = ICO
  cabecalho.writeUInt16LE(num, 4); // quantidade de imagens

  const diretorio = Buffer.alloc(16 * num);
  let offsetDados = 6 + 16 * num;

  for (let i = 0; i < num; i++) {
    const { lado, png } = camadas[i];
    const pos = i * 16;
    diretorio[pos] = lado >= 256 ? 0 : lado;     // 0 representa 256 px na especificação ICO
    diretorio[pos + 1] = lado >= 256 ? 0 : lado;
    diretorio[pos + 2] = 0;                      // sem paleta indexada
    diretorio[pos + 3] = 0;                      // reservado
    diretorio.writeUInt16LE(1, pos + 4);         // 1 plano de cor
    diretorio.writeUInt16LE(32, pos + 6);        // 32 bits por pixel (RGBA)
    diretorio.writeUInt32LE(png.length, pos + 8);
    diretorio.writeUInt32LE(offsetDados, pos + 12);
    offsetDados += png.length;
  }

  return Buffer.concat([cabecalho, diretorio, ...camadas.map((c) => c.png)]);
}

export function gerarTodosOsIcones() {
  const tamanhosIco = [16, 24, 32, 48, 64, 128, 256];
  const camadasIco = tamanhosIco.map((lado) => {
    const rgba = renderizarIconeRGBA(lado);
    return { lado, rgba, png: codificarPngRGBA(lado, rgba) };
  });

  const camada256 = camadasIco.find((c) => c.lado === 256);
  const rgba512 = renderizarIconeRGBA(512);
  const png512 = codificarPngRGBA(512, rgba512);
  const icoBuffer = codificarIcoMultiTamanho(camadasIco);

  const saidas = [
    { rel: 'build/icon.png', buf: camada256.png, desc: 'PNG 256x256 RGBA (Windows / Electron)' },
    { rel: 'build/icon-512.png', buf: png512, desc: 'PNG 512x512 RGBA (Master alta resolução)' },
    { rel: 'build/icon.ico', buf: icoBuffer, desc: `ICO multi-tamanho (${tamanhosIco.join(', ')} px)` },
    { rel: 'src/assets/icone.png', buf: camada256.png, desc: 'PNG 256x256 RGBA (Janela / Bandeja / Notificações)' },
  ];

  for (const s of saidas) {
    const destino = resolve(raiz, s.rel);
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, s.buf);
    console.log(`ícone → ${s.rel} (${s.desc}, ${s.buf.length} bytes)`);
  }

  return { camadasIco, png512, icoBuffer };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  gerarTodosOsIcones();
}
