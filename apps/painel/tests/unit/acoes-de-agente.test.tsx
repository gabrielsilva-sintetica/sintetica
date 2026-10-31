// Botões "Mandar para o Cursor", "Rodar no Colab" e "Mandar para o Claude Code" (quando aparecem, o que enviam, como
// acompanham o envio) e o Seletor da identidade.
import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Seletor } from '@painel/ui';
import { AcoesDeAgente, mapearEnvio, motivoDaFalha, pedidoAoVega, recomendarAgentes } from '../../features/tarefas/AcoesDeAgente';
import { EVENTO_PEDIR_AO_VEGA } from '../../lib/foco-do-vega';

afterEach(() => vi.restoreAllMocks());

describe('recomendarAgentes', () => {
  it('código chama o Cursor; trabalho pesado chama o Colab; a ferramenta do packet manda', () => {
    expect(recomendarAgentes({ tipo: 'tarefa', titulo: 'Corrigir bug no endpoint de login' }).cursor).toMatch(/código/);
    const pesado = recomendarAgentes({ tipo: 'tarefa', titulo: 'Treinar modelo', texto: 'fine-tune com dataset na GPU' });
    expect(pesado.colab).toMatch(/pesado/);
    expect(pesado.cursor).toBeNull();
    expect(recomendarAgentes({ tipo: 'packet', titulo: 'Qualquer', ferramenta: 'colab' }).colab).toBe('o packet é do Colab');
    expect(recomendarAgentes({ tipo: 'packet', titulo: 'Qualquer', ferramenta: 'claude_code' }).claude).toBe('o packet é do Claude Code');
    expect(recomendarAgentes({ tipo: 'tarefa', titulo: 'Ligar para o cliente' })).toEqual({ cursor: null, colab: null, claude: null, encerrado: false });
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
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Enviado ao Grok · Cursor'));
    const envio = f.mock.calls.find(([u]) => String(u).includes('/send')) as [string, RequestInit];
    expect(envio[0]).toContain('/api/packets/PKT-1/send');
    expect(JSON.parse(String(envio[1].body))).toEqual({ to: 'cursor' });
  });

  it('o Cursor que falhou no Grok aparece com o motivo, e o Claude Code passa a ser o recomendado', async () => {
    const ultimo = { command: { id: 'c9', kind: 'delegate_cursor', tool: 'cursor_cloud', status: 'failed', error: 'delegate_cursor indisponível: sem CURSOR_API_KEY nem CLI do Cursor no box; packet PKT-2 não despachado (evidência grok/x.txt)' } };
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(ultimo), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    );
    render(<AcoesDeAgente alvo={{ tipo: 'packet', titulo: 'Rotas do Drive', ferramenta: 'cursor_cloud', packetCode: 'PKT-2', packetStatus: 'dispatched' }} />);
    const alerta = await screen.findByRole('alert');
    expect(alerta.textContent).toContain('O Cursor não começou');
    expect(alerta.textContent).toContain('CURSOR_API_KEY');
    expect(alerta.textContent).not.toContain('evidência');
    expect(screen.getByTestId('mandar-para-claude').title).toBe('Recomendado: o Cursor não rodou no Grok');
    expect(screen.queryByTestId('mandar-para-cursor')).toBeNull();
    fireEvent.click(screen.getByText(/Outro agente/));
    expect(screen.getByTestId('mandar-para-cursor')).toBeTruthy();
  });

  it('lê o último envio do packet', () => {
    expect(mapearEnvio({ command: null })).toBeNull();
    expect(mapearEnvio({ command: { id: 'c1', tool: 'claude_code', kind: 'start_task', status: 'acked' } })).toEqual({ id: 'c1', agente: 'claude', status: 'acked', erro: null });
    expect(mapearEnvio({ command: { id: 'c2', tool: 'claude_code', status: 'acked', packet_status: 'claimed' } })?.status).toBe('done');
    expect(motivoDaFalha({ id: 'c', agente: 'colab', status: 'expired', erro: null })).toMatch(/expirou/);
    expect(motivoDaFalha({ id: 'c', agente: 'colab', status: 'failed', erro: 'sem GPU' })).toBe('sem GPU');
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
