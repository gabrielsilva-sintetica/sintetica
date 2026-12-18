// Insígnias dos sócios: título, anel, emblema e o título que o painel mostra no lugar de "Operador".
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Insignia, TituloDoUsuario, estiloDoTitulo } from '@painel/ui';
import { mapearUsuario } from '../../lib/usuario';

describe('insígnias dos sócios', () => {
  it('cada título tem a sua cor e o seu emblema; o resto cai no padrão', () => {
    expect(estiloDoTitulo('Imperador').emblema).toBe('imperial');
    expect(estiloDoTitulo('Rei').emblema).toBe('coroa');
    expect(estiloDoTitulo('Diplomata').emblema).toBe('louros');
    expect(estiloDoTitulo('Imperador').cores[1]).not.toBe(estiloDoTitulo('Rei').cores[1]);
    expect(estiloDoTitulo(null).emblema).toBe('estrela');
    expect(estiloDoTitulo('Inventado').emblema).toBe('estrela');
  });

  it('a foto vem dentro do anel, com o emblema no canto', () => {
    const html = renderToStaticMarkup(<Insignia titulo="Rei" avatar="data:image/webp;base64,AAAA" tamanho={40} />);
    expect(html).toContain('s-insignia-anel');
    expect(html).toContain('data:image/webp;base64,AAAA');
    expect(html).toContain('<svg');
    const sem = renderToStaticMarkup(<Insignia titulo="Rei" tamanho={40} />);
    expect(sem).not.toContain('<img');
  });

  it('o título aparece escrito, e sem título é Operador', () => {
    expect(renderToStaticMarkup(<TituloDoUsuario titulo="Imperador" />)).toContain('Imperador');
    expect(renderToStaticMarkup(<TituloDoUsuario titulo="Diplomata" />)).toContain('Diplomata');
    expect(renderToStaticMarkup(<TituloDoUsuario />)).toContain('Operador');
  });

  it('o usuário atual traz o título', () => {
    expect(mapearUsuario({ id: 'u1', username: 'Fernando', role: 'operator', titulo: 'Rei' })?.titulo).toBe('Rei');
    expect(mapearUsuario({ id: 'u2', username: 'x', role: 'operator' })?.titulo).toBeNull();
  });
});
