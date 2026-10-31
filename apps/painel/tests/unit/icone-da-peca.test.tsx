import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { IconeDaPeca } from '../../components/pecas/IconeDaPeca';
import type { IdDaPeca } from '../../components/pecas/catalogo';

describe('IconeDaPeca (D1c - Rodada 2)', () => {
  const ids: IdDaPeca[] = [
    'sol',
    'estacao-de-batalha',
    'estacao-vega',
    'estacao',
    'satelite',
    'nave',
  ];

  ids.forEach((id) => {
    it(`renderiza o ícone vetorial da peça "${id}" em SVG`, () => {
      const { container } = render(<IconeDaPeca id={id} tamanho={24} data-testid={`icone-${id}`} />);
      const svg = container.querySelector('svg');
      expect(svg).toBeDefined();
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
      expect(svg?.getAttribute('width')).toBe('24');
      expect(svg?.getAttribute('height')).toBe('24');
    });
  });

  it('cada peça tem desenho próprio e as do Vega trazem a máscara (contorno, dois olhos e o corte), nunca o monograma', () => {
    const desenhos = ids.map((id) => render(<IconeDaPeca id={id} />).container.innerHTML);
    expect(new Set(desenhos).size).toBe(ids.length);
    for (const id of ['sol', 'estacao-de-batalha', 'estacao-vega'] as const) {
      const { container } = render(<IconeDaPeca id={id} />);
      const mascara = [...container.querySelectorAll('g')].find(
        (g) => g.querySelector(':scope > path')?.getAttribute('d')?.startsWith('M 60 18') && g.querySelectorAll(':scope > line').length === 3,
      );
      expect(mascara).toBeDefined();
    }
  });

  it('renderiza fallback para planetas e ids desconhecidos', () => {
    const { container } = render(<IconeDaPeca id="planeta-1" tamanho={20} />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(container.querySelector('ellipse')).not.toBeNull();
  });
});
