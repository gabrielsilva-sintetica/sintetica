// A textura de superfície que a galáxia usa para um projeto (SuperficieDoPlaneta.tsx → texturaDoPlaneta): a própria do projeto,
// se existir, senão uma das genéricas, estável por um hash do slug. A seção no terreno (família `terreno` da fábrica) nasce do
// recorte DESSA mesma textura, para a obra combinar com o chão que se vê. Replica o hash FNV-1a de galaxia.ts (o teste compara).
import fs from 'node:fs';
import path from 'node:path';

export function hash(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Lê do próprio painel quais projetos têm superfície própria e quantas genéricas existem (a fonte única é o TSX). */
export function lerTexturas(raiz) {
  const arq = path.join(raiz, 'apps/painel/features/agentes/frota/SuperficieDoPlaneta.tsx');
  const t = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : '';
  const lista = t.match(/SUPERFICIES_DE_PROJETO\s*=\s*\[([^\]]*)\]/)?.[1] || '';
  return {
    proprias: [...lista.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]),
    genericas: Number.parseInt(t.match(/TEXTURAS_DE_SUPERFICIE\s*=\s*(\d+)/)?.[1] ?? '2', 10) || 2,
  };
}

/** Chave da textura do projeto: o próprio slug ou o número da genérica. */
export function texturaDoProjeto(slug, { proprias, genericas }) {
  return proprias.includes(slug) ? slug : String((hash(`superficie:${slug}`) % genericas) + 1);
}

/** Caminho (relativo à raiz do repositório) do arquivo da textura, que vai em `--recorte` da fábrica. */
export const arquivoDaTextura = (chave) => `apps/painel/public/painel/galaxia/hd/superficie-${chave}.webp`;
