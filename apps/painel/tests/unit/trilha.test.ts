// Trilha da plataforma e ambiente da galáxia: a fila não repete a faixa que acabou e passa por todas; os arquivos das
// faixas existem; o ambiente só soa com algo trabalhando e sobe com a proximidade.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { escolherProxima, JANELA_SEM_REPETIR_MS, TEMA_DA_GALAXIA, TRILHAS, type Faixa } from '../../lib/trilha';
import { mistura } from '../../lib/ambiente-da-galaxia';

const PUBLICO = path.resolve(__dirname, '../../public');

describe('trilha da plataforma', () => {
  it('as faixas locais e o tema da galáxia existem em public/; as geradas vêm do Storage', () => {
    for (const f of [...TRILHAS, TEMA_DA_GALAXIA].filter((t) => t.arquivo.startsWith('/'))) {
      expect(fs.existsSync(path.join(PUBLICO, f.arquivo))).toBe(true);
    }
    for (const f of TRILHAS.filter((t) => !t.arquivo.startsWith('/'))) expect(f.arquivo).toMatch(/^https:\/\/.+\/storage\/v1\/object\/public\/trilhas\//);
  });

  it('nunca repete uma faixa em menos de 4 horas', () => {
    const faixas: Faixa[] = Array.from({ length: 60 }, (_, i) => ({ id: `f${i}`, nome: `F${i}`, arquivo: `/f${i}.m4a` }));
    const historico: Record<string, number> = {};
    let agora = 0;
    let atual: string | null = null;
    const tocouEm = new Map<string, number>();
    for (let i = 0; i < 300; i++) {
      const id = escolherProxima(historico, atual, agora, Math.random, faixas);
      const antes = tocouEm.get(id);
      if (antes !== undefined) expect(agora - antes).toBeGreaterThanOrEqual(JANELA_SEM_REPETIR_MS);
      tocouEm.set(id, agora);
      historico[id] = agora;
      atual = id;
      agora += 5 * 60 * 1000; // faixas de 5 min: 60 faixas = 5 horas
    }
  });

  it('se todas tocaram na janela, volta a que tocou há mais tempo (e nunca a que acabou)', () => {
    const faixas: Faixa[] = [
      { id: 'a', nome: 'A', arquivo: '/a' },
      { id: 'b', nome: 'B', arquivo: '/b' },
      { id: 'c', nome: 'C', arquivo: '/c' },
    ];
    expect(escolherProxima({ a: 100, b: 50, c: 200 }, 'b', 300, () => 0, faixas)).toBe('a');
  });

  it('com as geradas, a plataforma soma mais de 4 horas de música', async () => {
    const geradas = (await import('../../lib/trilhas-geradas.json')).default as { duracao: number }[];
    const minutos = geradas.reduce((s, g) => s + g.duracao, 0) / 60 + 5 * 2.5;
    expect(minutos).toBeGreaterThanOrEqual(240);
  });
});

describe('ambiente da galáxia', () => {
  it('sem nada trabalhando, silêncio', () => {
    expect(mistura({ zoom: 2.5, focado: true, estacoes: 0, workers: 0, trafego: 0 })).toEqual({ zumbido: 0, oficina: 0, ronco: 0, radio: 0 });
  });

  it('de perto se ouve mais as estações e os workers; o ronco das rotas é de longe', () => {
    const longe = mistura({ zoom: 1, focado: false, estacoes: 2, workers: 2, trafego: 2 });
    const perto = mistura({ zoom: 2.2, focado: true, estacoes: 2, workers: 2, trafego: 2 });
    expect(perto.zumbido).toBeGreaterThan(longe.zumbido);
    expect(perto.oficina).toBeGreaterThan(longe.oficina);
    expect(longe.ronco).toBeGreaterThan(perto.ronco);
  });
});
