// Marca de cada cliente nos cartões da Carteira, no herói do Cliente e no cartão do CRM: um selo abstrato gerado
// (sem texto; public/painel/clientes/marcas) com as iniciais por cima em HTML. Não é o logo do cliente: o selo é
// escolhido pelo slug, então o mesmo cliente tem sempre o mesmo selo.

import React from 'react';
import estilos from './pecas.module.css';

export const TOTAL_DE_SELOS = 12;

/** Número do selo (1 a TOTAL_DE_SELOS) a partir do slug: estável e bem espalhado. */
export function seloDoCliente(slug: string): number {
  let h = 2166136261;
  for (const ch of slug) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return (h % TOTAL_DE_SELOS) + 1;
}

const PALAVRAS_FRACAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'the', 'and']);

/** Duas letras: as iniciais das duas primeiras palavras, ou as duas primeiras da única palavra. */
export function iniciais(nome: string): string {
  const palavras = nome
    .trim()
    .split(/\s+/)
    .filter((p) => p && !PALAVRAS_FRACAS.has(p.toLocaleLowerCase('pt-BR')));
  if (palavras.length === 0) return '?';
  const letras = palavras.length === 1 ? [...palavras[0]].slice(0, 2) : [[...palavras[0]][0], [...palavras[1]][0]];
  return letras.join('').toLocaleUpperCase('pt-BR');
}

export function MarcaDoCliente({ slug, nome, tamanho = 44 }: { slug: string; nome: string; tamanho?: number }) {
  const n = String(seloDoCliente(slug)).padStart(2, '0');
  const base = `/painel/clientes/marcas/selo-${n}`;
  return (
    <span className={estilos.marca} style={{ width: tamanho, height: tamanho, fontSize: Math.round(tamanho * 0.34) }} aria-hidden="true">
      <picture>
        <source srcSet={`${base}-160.avif 160w, ${base}-320.avif 320w`} sizes={`${tamanho}px`} type="image/avif" />
        <img
          src={`${base}-160.webp`}
          srcSet={`${base}-160.webp 160w, ${base}-320.webp 320w`}
          sizes={`${tamanho}px`}
          alt=""
          width={tamanho}
          height={tamanho}
          className={estilos.marcaSelo}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <span className={estilos.marcaIniciais}>{iniciais(nome)}</span>
    </span>
  );
}
