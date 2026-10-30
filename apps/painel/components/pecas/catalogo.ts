// Catálogo das peças visuais do painel (imagens e loops gerados por IA). Uma peça nova entra AQUI e a tela passa a usar
// sem mudar código de componente. Fluxo de produção (ordem certa, brandbook, scripts): docs/integracoes/pecas-visuais.md.
//
// Cada peça tem sempre a imagem parada (WebP com transparência) e, quando existir, o loop em WebM VP9 com alfa
// (gerado no Grok Imagine ou no Veo a partir da imagem parada e passado por scripts/pecas/alfa.sh). Sem loop, ou com
// movimento reduzido, a imagem parada aparece no lugar.

export type Gerador = 'gpt' | 'gemini' | 'grok' | 'antigravity';
export type GeradorDeLoop = 'grok-imagine' | 'veo';
export type Marca = 'monograma' | 'mascara' | 'corte';

export interface PecaVisual {
  id: string;
  /** o que é na tela, em uma frase */
  descricao: string;
  /** WebP transparente (sempre existe) */
  imagem: string;
  /** WebM VP9 com alfa, em loop sem emenda (opcional) */
  loop?: string;
  geradoPor: Gerador;
  loopPor?: GeradorDeLoop;
  /** marcas do Vega embutidas no desenho (brandbook em docs/marca) */
  marcas?: Marca[];
  /** placa lisa do casco onde a logo é gravada (centro e raio em fração do quadrado da imagem) */
  placa?: { cx: number; cy: number; r: number };
}

const G = '/painel/galaxia';

export const PECAS = {
  sol: {
    id: 'sol',
    descricao: 'Sol no centro da galáxia: o Vega, cérebro do painel',
    imagem: `${G}/sol.webp`,
    loop: `${G}/sol-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'veo',
  },
  'estacao-de-batalha': {
    id: 'estacao-de-batalha',
    descricao: 'Estação de batalha de um Grok Bot central, estilo Star Wars: a máscara do Vega acesa no prato do superlaser',
    imagem: `${G}/estacao-de-batalha.webp`,
    loop: `${G}/estacao-de-batalha-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  'estacao-vega': {
    id: 'estacao-vega',
    descricao: 'Estação de comando do Vega: anel atravessado pelo corte, hangares nas laterais e a máscara acesa no núcleo',
    imagem: `${G}/estacao-vega.webp`,
    loop: `${G}/estacao-vega-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  estacao: {
    id: 'estacao',
    descricao: 'Bot de tarefa em órbita do planeta: módulo com a máscara e painéis em forma de corte',
    imagem: `${G}/estacao.webp`,
    loop: `${G}/estacao-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  satelite: {
    id: 'satelite',
    descricao: 'Agente (chat, sessão, VM, CLI) em órbita de quem o comanda: satélite com a placa de vidro onde a logo da ferramenta é gravada',
    imagem: `${G}/satelite.webp`,
    loop: `${G}/satelite-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['corte'],
    placa: { cx: 0.567, cy: 0.514, r: 0.145 },
  },
  nave: {
    id: 'nave',
    descricao: 'Nave nas rotas do Vega: caça esguio apontando para a direita, as fendas dos olhos da máscara no nariz e o corte na fuselagem',
    imagem: `${G}/nave.webp`,
    loop: `${G}/nave-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  'planeta-1': { id: 'planeta-1', descricao: 'Planeta: gigante gasoso com o anel atravessado pelo corte', imagem: `${G}/planeta-1.webp`, loop: `${G}/planeta-1-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['corte'] },
  'planeta-2': { id: 'planeta-2', descricao: 'Planeta: rochoso com a maior fenda de luz no desenho do corte', imagem: `${G}/planeta-2.webp`, loop: `${G}/planeta-2-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['corte'] },
  'planeta-3': { id: 'planeta-3', descricao: 'Planeta: gelo lavanda com a aurora do polo na forma da máscara', imagem: `${G}/planeta-3.webp`, loop: `${G}/planeta-3-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara'] },
  'planeta-4': { id: 'planeta-4', descricao: 'Planeta: oceânico violeta, o olho da tempestade é a máscara', imagem: `${G}/planeta-4.webp`, loop: `${G}/planeta-4-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara'] },
  'planeta-5': { id: 'planeta-5', descricao: 'Planeta: vulcânico, os rios de lava desenham a máscara e o corte', imagem: `${G}/planeta-5.webp`, loop: `${G}/planeta-5-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara', 'corte'] },
  'planeta-6': { id: 'planeta-6', descricao: 'Planeta: tecnológico, as luzes das cidades formam a máscara e o corte', imagem: `${G}/planeta-6.webp`, loop: `${G}/planeta-6-loop.webm`, geradoPor: 'gpt', loopPor: 'grok-imagine', marcas: ['mascara', 'corte'] },
  worker: {
    id: 'worker',
    descricao: 'Worker: um chat aberto numa guia de navegador por um agente; drone de manutenção com a máscara como cabeça e o corte nas asas',
    imagem: `${G}/worker.webp`,
    loop: `${G}/worker-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
  carga: {
    id: 'carga',
    descricao: 'Carga: o resultado que um worker acabou de entregar, voando até a estação de quem o comanda; contêiner com a máscara na face',
    imagem: `${G}/carga.webp`,
    loop: `${G}/carga-loop.webm`,
    geradoPor: 'gpt',
    loopPor: 'grok-imagine',
    marcas: ['mascara', 'corte'],
  },
} as const satisfies Record<string, PecaVisual>;

export type IdDaPeca = keyof typeof PECAS;

export function peca(id: IdDaPeca): PecaVisual {
  return PECAS[id];
}
