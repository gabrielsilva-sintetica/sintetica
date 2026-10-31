// Copia o ícone da marca (a fonte é o painel) para onde o programa e o instalador esperam.
// O electron-builder converte o PNG de 512 px em .ico sozinho.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..');
const marca = resolve(raiz, '../painel/public/painel/brand/icon-512.png');

for (const destino of ['build/icon.png', 'src/assets/icone.png']) {
  const alvo = resolve(raiz, destino);
  mkdirSync(dirname(alvo), { recursive: true });
  copyFileSync(marca, alvo);
  console.log(`ícone → ${destino}`);
}
