'use strict';

// Tamanho, posição e estado da janela lembrados entre aberturas. Guarda num JSON dentro de userData.

const fs = require('node:fs');
const path = require('node:path');

const PADRAO = { largura: 1440, altura: 900, maximizada: true, telaCheia: false };

function arquivo(pasta) {
  return path.join(pasta, 'janela.json');
}

function ler(pasta) {
  try {
    const bruto = JSON.parse(fs.readFileSync(arquivo(pasta), 'utf8'));
    return { ...PADRAO, ...bruto };
  } catch {
    return { ...PADRAO };
  }
}

function gravar(pasta, estado) {
  try {
    fs.mkdirSync(pasta, { recursive: true });
    fs.writeFileSync(arquivo(pasta), JSON.stringify(estado));
  } catch {
    // disco indisponível: a janela só não lembra desta vez
  }
}

/** A posição lembrada só vale se ainda cai dentro de alguma tela (monitor desligado desde a última vez). */
function posicaoVisivel(estado, areas) {
  if (typeof estado.x !== 'number' || typeof estado.y !== 'number') return false;
  return areas.some(
    (a) => estado.x >= a.x - 20 && estado.y >= a.y - 20 && estado.x + 120 <= a.x + a.width && estado.y + 60 <= a.y + a.height,
  );
}

module.exports = { PADRAO, ler, gravar, posicaoVisivel };
