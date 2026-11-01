import { describe, expect, it } from 'vitest';
import { NAV_ITEMS } from '@painel/ui';
import { ATALHOS, EM_CONSTRUCAO, NOVIDADES, PLATAFORMA, TELAS, VISUALIZACOES, casa, normalizar, telaDoGuia } from '../../features/guia/dados';

describe('Guia do painel', () => {
  it('todo item do menu tem uma explicação completa (falha se uma tela nova ficar sem)', () => {
    const semExplicacao = NAV_ITEMS.filter((i) => !telaDoGuia(i.id)).map((i) => i.id);
    expect(semExplicacao).toEqual([]);
    for (const item of NAV_ITEMS) {
      const t = telaDoGuia(item.id)!;
      expect(t.resumo.length, item.id).toBeGreaterThan(10);
      expect(t.serve.length, item.id).toBeGreaterThan(10);
      expect(t.mostra.length, item.id).toBeGreaterThan(0);
      expect(t.faz.length, item.id).toBeGreaterThan(0);
      expect(t.passos.length, item.id).toBeGreaterThan(0);
      expect(t.fonte, item.id).not.toBe('');
    }
  });

  it('não há explicação de tela que saiu do menu, nem id repetido', () => {
    const ids = NAV_ITEMS.map((i) => i.id);
    expect(TELAS.filter((t) => !ids.includes(t.id)).map((t) => t.id)).toEqual([]);
    const todos = [...TELAS.map((t) => t.id), ...VISUALIZACOES.map((t) => t.id), ...PLATAFORMA.map((t) => t.id)];
    expect(new Set(todos).size).toBe(todos.length);
  });

  it('visualizações, plataforma, novidades, atalhos e pendências têm conteúdo e fonte', () => {
    for (const t of [...VISUALIZACOES, ...PLATAFORMA]) {
      expect(t.itens.length, t.id).toBeGreaterThan(0);
      expect(t.fonte, t.id).not.toBe('');
    }
    expect(VISUALIZACOES.map((t) => t.id)).toEqual(expect.arrayContaining(['viz-galaxia', 'viz-spider', 'viz-universo', 'viz-comercial', 'viz-transicoes']));
    expect(NOVIDADES.length).toBeGreaterThan(0);
    expect(ATALHOS.length).toBeGreaterThan(0);
    for (const e of EM_CONSTRUCAO) expect(e.fonte, e.titulo).not.toBe('');
  });

  it('a busca ignora acento e caixa e exige todos os termos', () => {
    expect(normalizar('Galáxia')).toBe('galaxia');
    expect(casa('A Galáxia da frota', 'galaxia FROTA')).toBe(true);
    expect(casa('A Galáxia da frota', 'galaxia spider')).toBe(false);
    expect(casa('qualquer coisa', '')).toBe(true);
  });
});
