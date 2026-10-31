// As peças de arte da teia (feitas pelos Workers da frota: Gemini Pro para os nós, o fundo e o banner, Grok Imagine para o
// loop; o ChatGPT estava sem login na hora, o manifesto em assets-src/spider/teia.json conta a troca). Cada uma é opcional: a teia desenha em código o que ainda não chegou e passa a
// usar a arte assim que o arquivo existe em `public/painel/spider/teia/` (sem mudar componente).
import type { Camada } from '../../lib/camadas';

const PASTA = '/painel/spider/teia';

export const PECAS_DA_TEIA = {
  fundo: `${PASTA}/teia-fundo.webp`,
  loop: `${PASTA}/teia-loop.webm`,
  banner: `${PASTA}/banner.webp`,
  nos: {
    sol: `${PASTA}/no-sol.webp`,
    diretor: `${PASTA}/no-diretor.webp`,
    gerente: `${PASTA}/no-gerente.webp`,
    fabrica: `${PASTA}/no-industria.webp`,
    worker: `${PASTA}/no-worker.webp`,
    agente: `${PASTA}/no-diretor.webp`,
  } satisfies Record<Camada, string>,
} as const;

/** Carrega uma imagem; devolve null se o arquivo ainda não existe (404) ou o navegador não conseguir. */
export function carregarImagem(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') return resolve(null);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
