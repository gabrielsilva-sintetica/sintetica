// Gera o SVG da teia vetorial do Spider (a mesma conta de `apps/painel/features/spider/mapa/teia-vetorial.ts`: 36 raios,
// anéis a partir de 140 com razão 1,24 e lados que cedem 3,4% para o centro, gotas de luz nos cruzamentos).
// Uso (da raiz): node scripts/pecas/teia_vetor.mjs   ->  apps/painel/public/painel/spider/mapa/teia-vetor.svg
import { mkdirSync, writeFileSync } from 'node:fs';

const RAIOS = 36;
const R0 = 140;
const RAZAO = 1.24;
const CURVA = 0.034;
const LIMITE = 4200;
const f = (n) => Math.round(n * 10) / 10;

const aneis = [];
for (let r = R0; r <= LIMITE; r *= RAZAO) aneis.push(r);

let raios = '';
for (let i = 0; i < RAIOS; i++) {
  const a = (i / RAIOS) * Math.PI * 2;
  const mestre = i % 3 === 0;
  raios += `<line x1="${f(Math.cos(a) * R0 * 0.5)}" y1="${f(Math.sin(a) * R0 * 0.5)}" x2="${f(Math.cos(a) * LIMITE)}" y2="${f(Math.sin(a) * LIMITE)}" stroke="#eaf3ff" stroke-opacity="${mestre ? 0.28 : 0.15}" stroke-width="${mestre ? 3 : 1.8}"/>`;
}
let paths = '';
let gotas = '';
aneis.forEach((r, k) => {
  const forte = Math.exp(-k / 14);
  let d = '';
  for (let i = 0; i < RAIOS; i++) {
    const a0 = (i / RAIOS) * Math.PI * 2;
    const a1 = ((i + 1) / RAIOS) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const rc = (r * (1 - CURVA)) / Math.cos(Math.PI / RAIOS);
    if (i === 0) d += `M${f(Math.cos(a0) * r)} ${f(Math.sin(a0) * r)}`;
    d += `Q${f(Math.cos(am) * rc)} ${f(Math.sin(am) * rc)} ${f(Math.cos(a1) * r)} ${f(Math.sin(a1) * r)}`;
  }
  paths += `<path d="${d}" fill="none" stroke="#eaf3ff" stroke-opacity="${f((0.1 + 0.2 * forte) * 100) / 100}" stroke-width="${f(1.6 + forte * 2)}"/>`;
  if (k % 2 === 0) for (let i = 0; i < RAIOS; i++) {
    const a = (i / RAIOS) * Math.PI * 2;
    gotas += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(2.2 + forte * 3)}"/>`;
  }
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-${LIMITE} -${LIMITE} ${LIMITE * 2} ${LIMITE * 2}" role="img" aria-label="Teia vetorial do Spider">
<title>Teia vetorial do Spider</title>
<g>${raios}</g>
<g>${paths}</g>
<g fill="#eaf3ff" fill-opacity="0.55">${gotas}</g>
</svg>
`;
const destino = new URL('../../apps/painel/public/painel/spider/mapa/teia-vetor.svg', import.meta.url);
mkdirSync(new URL('./', destino), { recursive: true });
writeFileSync(destino, svg);
console.log(`teia-vetor.svg: ${svg.length} bytes, ${aneis.length} anéis`);
