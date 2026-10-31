// Motor de níveis de detalhe da galáxia (GVI frente 1): pirâmide, fila por prioridade, LRU e limite de zoom.
import { describe, expect, it } from 'vitest';
import {
  ancestral,
  existe,
  ladoMaximo,
  ladrilhosNaCaixa,
  mapaDeNiveis,
  nivelParaTela,
  oQueDesenhar,
  porPrioridade,
  urlDoLadrilho,
  type Manifesto,
} from '../../features/agentes/frota/lod/piramide';
import { CarregadorDeLadrilhos, OrcamentoLRU, PEDIDOS_JUNTOS } from '../../features/agentes/frota/lod/carregador';
import { avisarCamera, limiteDaVista, registrarMedida, esquecerMedida } from '../../features/agentes/frota/lod/motor';
import { quadradoNaCaixa } from '../../features/agentes/frota/lod/CorpoEmNiveis';

const manifesto: Manifesto = {
  corpo: 'superficies/k2con',
  versao: '2026-10-31a',
  ladrilho: 512,
  zMax: 4,
  niveis: { '0': 'inteiro', '1': 'inteiro', '2': 'inteiro', '3': ['2-2', '2-3'], '4': ['4-4'] },
  alfa: false,
};

describe('nível pela tela', () => {
  it('pede o nível que não estica mais de 15%', () => {
    expect(nivelParaTela(100, 4)).toBe(0);
    expect(nivelParaTela(512, 4)).toBe(0);
    expect(nivelParaTela(580, 4)).toBe(0); // 13% esticado: ainda o 0
    expect(nivelParaTela(600, 4)).toBe(1);
    expect(nivelParaTela(2048, 4)).toBe(2);
    expect(nivelParaTela(4096 * 1.1, 4)).toBe(3);
    expect(nivelParaTela(1e6, 4)).toBe(4); // nunca passa do zMax
  });
  it('o fim do corpo é o nível mais fundo esticado 1,5x', () => {
    expect(ladoMaximo(3)).toBe(4096 * 1.5);
  });
});

describe('pirâmide esparsa', () => {
  const mapa = mapaDeNiveis(manifesto);
  it('sabe quais ladrilhos existem', () => {
    expect(existe(mapa, { z: 2, x: 3, y: 3 })).toBe(true);
    expect(existe(mapa, { z: 2, x: 4, y: 0 })).toBe(false);
    expect(existe(mapa, { z: 3, x: 2, y: 3 })).toBe(true);
    expect(existe(mapa, { z: 3, x: 0, y: 0 })).toBe(false);
    expect(existe(mapa, { z: 5, x: 0, y: 0 })).toBe(false);
  });
  it('o que falta é coberto pelo ancestral que existe', () => {
    expect(ancestral({ z: 4, x: 9, y: 1 }, (l) => existe(mapa, l))).toEqual({ z: 2, x: 2, y: 0 });
    expect(ancestral({ z: 4, x: 4, y: 4 }, (l) => existe(mapa, l))).toEqual({ z: 4, x: 4, y: 4 });
  });
  it('nome do arquivo no formato do contrato', () => {
    expect(urlDoLadrilho(manifesto, { z: 3, x: 5, y: 2 }, 'https://b')).toBe('https://b/superficies/k2con/2026-10-31a/3/5-2.webp');
  });
});

describe('ladrilhos da vista', () => {
  it('só os que cruzam a caixa, cortados nas bordas do corpo', () => {
    const l = ladrilhosNaCaixa({ x0: -50, y0: 260, x1: 300, y1: 400 }, 1024, 2); // ladrilho de 256
    expect(l.map((t) => `${t.x}-${t.y}`).sort()).toEqual(['0-1', '1-1']);
  });
  it('o centro primeiro, o raso antes do fundo', () => {
    const l = porPrioridade([{ z: 1, x: 0, y: 0 }, { z: 1, x: 1, y: 1 }, { z: 1, x: 1, y: 0 }], 1024, { x: 900, y: 900 });
    expect(l[0]).toEqual({ z: 1, x: 1, y: 1 });
  });
  it('desenha o ancestral pronto sem repetir, do raso ao fundo', () => {
    const prontos = new Set(['1/0-0', '2/1-1']);
    const lista = oQueDesenhar(
      [{ z: 2, x: 0, y: 0 }, { z: 2, x: 1, y: 0 }, { z: 2, x: 1, y: 1 }],
      (l) => prontos.has(`${l.z}/${l.x}-${l.y}`),
    );
    expect(lista).toEqual([{ z: 1, x: 0, y: 0 }, { z: 2, x: 1, y: 1 }]);
  });
  it('a peça que não é quadrada fica centrada como o <image> faz', () => {
    expect(quadradoNaCaixa({ conteudo: [0, 0.1, 1, 0.9] }, 0, 0, 100, 100)).toEqual({ x: 0, y: 0, lado: 100 });
    expect(quadradoNaCaixa({}, 10, 10, 50, 50)).toEqual({ x: 10, y: 10, lado: 50 });
  });
});

describe('memória', () => {
  it('descarta o mais antigo, nunca o que está na tela', () => {
    const fora: string[] = [];
    const lru = new OrcamentoLRU(3, (c) => fora.push(c));
    const emUso = (c: string) => c === 'a';
    lru.guardar('a', 1, emUso);
    lru.guardar('b', 1, emUso);
    lru.guardar('c', 1, emUso);
    lru.tocar('b');
    lru.guardar('d', 1, emUso);
    expect(fora).toEqual(['c']);
    expect(lru.usado).toBe(3);
  });
});

describe('fila', () => {
  it('pede no máximo 6 juntos, pela prioridade, e cancela o que ninguém quer', async () => {
    const pedidos: string[] = [];
    const resolver: Array<() => void> = [];
    const c = new CarregadorDeLadrilhos(1e9, (url) => {
      pedidos.push(url);
      return new Promise((ok) => resolver.push(() => ok(`blob:${url}`)));
    }, () => undefined);
    const urls = Array.from({ length: 10 }, (_, i) => `u${i}`);
    c.pedir('corpo', urls);
    expect(pedidos).toEqual(urls.slice(0, PEDIDOS_JUNTOS));
    c.pedir('corpo', ['u9', 'u8']); // a câmera andou: u6, u7 saem da fila
    resolver.splice(0).forEach((f) => f());
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    expect(pedidos.slice(PEDIDOS_JUNTOS).sort()).toEqual(['u8', 'u9']);
    expect(c.pronto('u0')).toBe('blob:u0');
  });
});

describe('limite de zoom pelos corpos grandes na vista', () => {
  it('o corpo grande na vista segura; o pequeno e o de fora não', () => {
    avisarCamera(10);
    registrarMedida('estacao', { x0: 400, y0: 300, x1: 600, y1: 500 }, 3072, 1); // 1024 × 1,5 = 1536: metade do lado atual
    registrarMedida('longe', { x0: -500, y0: 0, x1: -20, y1: 400 }, 3072, 0);
    registrarMedida('pequeno', { x0: 0, y0: 0, x1: 20, y1: 20 }, 3072, 0);
    expect(limiteDaVista({ x: 0, y: 0, w: 1000, h: 800 })).toBe(10); // nunca abaixo do zoom atual
    esquecerMedida('estacao');
    registrarMedida('estacao', { x0: 400, y0: 300, x1: 600, y1: 500 }, 768, 1);
    expect(limiteDaVista({ x: 0, y: 0, w: 1000, h: 800 })).toBe(20);
    esquecerMedida('estacao');
    expect(limiteDaVista({ x: 0, y: 0, w: 1000, h: 800 })).toBe(Infinity);
    esquecerMedida('longe');
    esquecerMedida('pequeno');
  });
});
