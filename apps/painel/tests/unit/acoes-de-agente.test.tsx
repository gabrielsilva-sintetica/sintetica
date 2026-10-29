// Botões "Mandar para o Cursor" e "Rodar no Colab" (quando aparecem, o que enviam) e o Seletor da identidade.
import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Seletor } from '@painel/ui';
import { AcoesDeAgente, pedidoAoVega, recomendarAgentes } from '../../features/tarefas/AcoesDeAgente';
import { EVENTO_PEDIR_AO_VEGA } from '../../lib/foco-do-vega';

afterEach(() => vi.restoreAllMocks());

describe('recomendarAgentes', () => {
  it('código chama o Cursor; trabalho pesado chama o Colab; a ferramenta do packet manda', () => {
    expect(recomendarAgentes({ tipo: 'tarefa', titulo: 'Corrigir bug no endpoint de login' }).cursor).toMatch(/código/);
    const pesado = recomendarAgentes({ tipo: 'tarefa', titulo: 'Treinar modelo', texto: 'fine-tune com dataset na GPU' });
    expect(pesado.colab).toMatch(/pesado/);
    expect(pesado.cursor).toBeNull();
    expect(recomendarAgentes({ tipo: 'packet', titulo: 'Qualquer', ferramenta: 'colab' }).colab).toBe('o packet é do Colab');
    expect(recomendarAgentes({ tipo: 'tarefa', titulo: 'Ligar para o cliente' })).toEqual({ cursor: null, colab: null, encerrado: false });
  });

  it('tarefa encerrada ou packet já pego não mostra nada', () => {
    expect(recomendarAgentes({ tipo: 'tarefa', titulo: 'API', tarefaStatus: 'done' }).encerrado).toBe(true);
    expect(recomendarAgentes({ tipo: 'packet', titulo: 'API', packetStatus: 'claimed' }).encerrado).toBe(true);
    expect(recomendarAgentes({ tipo: 'packet', titulo: 'API', packetStatus: 'dispatched' }).encerrado).toBe(false);
  });
});

describe('AcoesDeAgente', () => {
  it('com packet enviável, o clique manda direto pela API', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'dispatched', command_id: 'c1' }), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    );
    render(<AcoesDeAgente alvo={{ tipo: 'packet', titulo: 'Rota nova', ferramenta: 'cursor_cloud', packetCode: 'PKT-1', packetStatus: 'draft' }} />);
    expect(screen.queryByTestId('mandar-para-colab')).toBeNull();
    fireEvent.click(screen.getByTestId('mandar-para-cursor'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('No Cursor'));
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/api/packets/PKT-1/send');
    expect(JSON.parse(String(init.body))).toEqual({ to: 'cursor' });
  });

  it('sem packet, o pedido vai para o Vega flutuante', () => {
    const pedidos: string[] = [];
    const ouvir = (e: Event) => pedidos.push((e as CustomEvent<string>).detail);
    window.addEventListener(EVENTO_PEDIR_AO_VEGA, ouvir);
    const alvo = { tipo: 'tarefa' as const, titulo: 'Processar vídeos em lote', projeto: 'iocus' };
    render(<AcoesDeAgente alvo={alvo} />);
    fireEvent.click(screen.getByTestId('mandar-para-colab'));
    window.removeEventListener(EVENTO_PEDIR_AO_VEGA, ouvir);
    expect(pedidos).toEqual([pedidoAoVega('colab', alvo)]);
    expect(pedidos[0]).toContain('iniciar_job_colab');
  });

  it('sem recomendação, os dois aparecem; com recomendação, o outro fica atrás de "Outro agente"', () => {
    const { unmount } = render(<AcoesDeAgente alvo={{ tipo: 'tarefa', titulo: 'Ligar para o cliente' }} />);
    expect(screen.getByTestId('mandar-para-cursor')).toBeTruthy();
    expect(screen.getByTestId('mandar-para-colab')).toBeTruthy();
    unmount();
    render(<AcoesDeAgente alvo={{ tipo: 'tarefa', titulo: 'Criar componente da tela' }} />);
    expect(screen.queryByTestId('mandar-para-colab')).toBeNull();
    fireEvent.click(screen.getByText(/Outro agente/));
    expect(screen.getByTestId('mandar-para-colab')).toBeTruthy();
  });
});

describe('Seletor', () => {
  function Caso() {
    const [v, setV] = useState('b');
    return (
      <Seletor
        rotulo="Letra"
        valor={v}
        aoMudar={setV}
        opcoes={[
          { valor: 'a', rotulo: 'Alfa' },
          { valor: 'b', rotulo: 'Bravo' },
          { valor: 'c', rotulo: 'Charlie', desabilitada: true },
          { valor: 'd', rotulo: 'Delta' },
        ]}
      />
    );
  }

  it('abre a lista própria, escolhe pelo clique e pelo teclado e pula a desabilitada', () => {
    render(<Caso />);
    const gatilho = screen.getByRole('combobox', { name: 'Letra' }) as HTMLButtonElement;
    expect(gatilho.value).toBe('b');
    fireEvent.click(gatilho);
    fireEvent.click(screen.getByRole('option', { name: 'Alfa' }));
    expect(gatilho.value).toBe('a');
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.keyDown(gatilho, { key: 'ArrowDown' });
    expect(screen.getByRole('listbox')).toBeTruthy();
    fireEvent.keyDown(gatilho, { key: 'ArrowDown' });
    fireEvent.keyDown(gatilho, { key: 'ArrowDown' });
    fireEvent.keyDown(gatilho, { key: 'Enter' });
    expect(gatilho.value).toBe('d');

    fireEvent.keyDown(gatilho, { key: 'Enter' });
    fireEvent.keyDown(gatilho, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(gatilho.value).toBe('d');
  });
});
