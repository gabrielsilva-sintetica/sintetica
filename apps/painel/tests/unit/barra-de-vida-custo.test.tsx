// Barra de vida do custo: o Gabriel liga, define o limite (por dia ou do período) e a partir de quando ela aparece.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  PREFERENCIA_PADRAO,
  deveMostrarBarra,
  gravarPreferencia,
  lerPreferencia,
  normalizarPreferencia,
  tetoDoPeriodo,
} from '../../features/custos/barra-de-vida';
import { BarraDeVidaDoCusto } from '../../features/custos/BarraDeVidaDoCusto';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('preferência da barra de vida', () => {
  it('padrão desligado e sem limite; lixo no armazenamento volta ao padrão', () => {
    expect(lerPreferencia()).toEqual(PREFERENCIA_PADRAO);
    expect(normalizarPreferencia({ ligada: 'sim', limiteUsd: -3, escopo: 'mes', aPartirDe: 33 })).toEqual(PREFERENCIA_PADRAO);
    expect(normalizarPreferencia([1, 2])).toEqual(PREFERENCIA_PADRAO);
  });

  it('grava e lê de volta', () => {
    gravarPreferencia({ ligada: true, limiteUsd: 5, escopo: 'periodo', aPartirDe: 80 });
    expect(lerPreferencia()).toEqual({ ligada: true, limiteUsd: 5, escopo: 'periodo', aPartirDe: 80 });
  });

  it('com o armazenamento bloqueado, não quebra e usa o padrão', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(() => gravarPreferencia({ ligada: true, limiteUsd: 1, escopo: 'dia', aPartirDe: 0 })).not.toThrow();
    expect(lerPreferencia()).toEqual(PREFERENCIA_PADRAO);
  });

  it('teto: limite por dia vezes os dias, ou o limite do período', () => {
    expect(tetoDoPeriodo({ ligada: true, limiteUsd: 2, escopo: 'dia', aPartirDe: 0 }, 7)).toBe(14);
    expect(tetoDoPeriodo({ ligada: true, limiteUsd: 2, escopo: 'periodo', aPartirDe: 0 }, 30)).toBe(2);
  });

  it('aparece só ligada, com limite e depois do ponto escolhido', () => {
    const p = { ligada: true, limiteUsd: 10, escopo: 'periodo' as const, aPartirDe: 80 };
    expect(deveMostrarBarra(p, 7.99, 7)).toBe(false);
    expect(deveMostrarBarra(p, 8, 7)).toBe(true);
    expect(deveMostrarBarra({ ...p, aPartirDe: 0 }, 0, 7)).toBe(true);
    expect(deveMostrarBarra({ ...p, ligada: false }, 50, 7)).toBe(false);
    expect(deveMostrarBarra({ ...p, limiteUsd: 0 }, 50, 7)).toBe(false);
  });
});

describe('cartão da barra de vida na tela de Custos', () => {
  it('desligada por padrão; ao ligar com limite, mostra a barra com o gasto real', () => {
    render(<BarraDeVidaDoCusto gastoUsd={3.5} dias={7} />);
    expect(screen.getByText('Barra desligada.')).toBeTruthy();
    expect(screen.queryByRole('meter')).toBeNull();

    fireEvent.click(screen.getByLabelText('Mostrar a barra de vida'));
    expect(screen.getByText('Defina um limite para a barra aparecer.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Limite (US$)'), { target: { value: '1' } });
    const barra = screen.getByRole('meter');
    expect(barra.getAttribute('aria-valuetext')).toBe('US$ 3.50 de US$ 7.00');
    expect(lerPreferencia()).toEqual({ ligada: true, limiteUsd: 1, escopo: 'dia', aPartirDe: 0 });
  });

  it('fica escondida até o gasto passar do ponto escolhido', () => {
    gravarPreferencia({ ligada: true, limiteUsd: 10, escopo: 'periodo', aPartirDe: 80 });
    render(<BarraDeVidaDoCusto gastoUsd={3} dias={7} />);
    expect(screen.queryByRole('meter')).toBeNull();
    expect(screen.getByText(/Escondida até o gasto passar de 80% do limite/)).toBeTruthy();
  });
});
