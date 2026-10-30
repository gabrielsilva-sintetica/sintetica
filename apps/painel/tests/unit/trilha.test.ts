// Trilha da plataforma e ambiente da galáxia: a fila não repete a faixa que acabou e passa por todas; os arquivos das
// faixas existem; o ambiente só soa com algo trabalhando e sobe com a proximidade.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { proximaDaFila, TEMA_DA_GALAXIA, TRILHAS } from '../../lib/trilha';
import { mistura } from '../../lib/ambiente-da-galaxia';

const PUBLICO = path.resolve(__dirname, '../../public');

describe('trilha da plataforma', () => {
  it('todas as faixas e o tema da galáxia existem em public/', () => {
    for (const f of [...TRILHAS, TEMA_DA_GALAXIA]) expect(fs.existsSync(path.join(PUBLICO, f.arquivo))).toBe(true);
  });

  it('a fila passa por todas as faixas sem repetir a que acabou', () => {
    let fila: string[] = [];
    let atual: string | null = null;
    const tocadas: string[] = [];
    for (let i = 0; i < TRILHAS.length * 3; i++) {
      const r = proximaDaFila(fila, atual, () => 0.37);
      expect(r.faixa).not.toBe(atual);
      tocadas.push(r.faixa);
      fila = r.fila;
      atual = r.faixa;
    }
    expect(new Set(tocadas.slice(0, TRILHAS.length - 1)).size).toBe(TRILHAS.length - 1);
    expect(new Set(tocadas)).toEqual(new Set(TRILHAS.map((t) => t.id)));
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
