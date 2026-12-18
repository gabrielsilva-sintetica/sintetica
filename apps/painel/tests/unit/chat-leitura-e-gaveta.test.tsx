// Chat do Vega: texto fácil de ler (markdown com títulos, listas, tabelas), lateral e gaveta retráteis com o estado
// lembrado, e a gaveta "Trabalho do Vega" com a frota real por camada no lugar do desenho de roteamento antigo.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { blocosDoTexto, ehMensagemCurta, SafeMarkdown } from '../../features/chat/lib/safe-markdown';
import { CAMADA_DO_ALVO, resumirFrota } from '../../features/chat/lib/frota-ativa';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { mapearManual } from '../../lib/camadas';
import { CHAVES_DO_CHAT, gravarLembrado, lerLembrado } from '../../features/chat/lib/lembrar';
import { AgentLayerIndicator } from '../../features/chat/components/AgentLayerIndicator';
import { ChatThreadList } from '../../features/chat/components/ChatThreadList';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('markdown do chat', () => {
  it('entende títulos, listas, tabela, citação, divisor e preserva quebra de linha simples', () => {
    const md = ['## Resumo', '', 'linha um', 'linha dois', '', '1. primeiro', '2. segundo', '   - filho', '', '| Nome | Valor |', '| --- | --- |', '| a | 1 |', '| b | 2 |', '', '> nota', '', '---'].join('\n');
    const tipos = blocosDoTexto(md).map((b) => b.tipo);
    expect(tipos).toEqual(['titulo', 'paragrafo', 'lista', 'tabela', 'citacao', 'divisor']);
    const [titulo, par, lista, tabela] = blocosDoTexto(md);
    expect(titulo).toMatchObject({ nivel: 2, texto: 'Resumo' });
    expect(par).toMatchObject({ linhas: ['linha um', 'linha dois'] });
    expect(lista).toMatchObject({ ordenada: true, itens: [{ nivel: 0, ordenada: true }, { nivel: 0, ordenada: true }, { nivel: 1, ordenada: false }] });
    expect(tabela).toMatchObject({ cabecalho: ['Nome', 'Valor'], linhas: [['a', '1'], ['b', '2']] });
  });

  it('desenha a tabela rolável, a quebra de linha e continua escapando HTML e link perigoso', () => {
    render(<SafeMarkdown content={'a\nb\n\n| x | y |\n|---|---|\n| 1 | **2** |\n\n<script>alert(1)</script> [ruim](javascript:alert(1))'} />);
    expect(screen.getByRole('region', { name: 'Tabela' }).querySelectorAll('td')).toHaveLength(2);
    expect(screen.getByText('2').tagName).toBe('STRONG');
    expect(document.querySelector('br')).not.toBeNull();
    expect(document.querySelector('script')).toBeNull();
    expect(document.querySelector('a[href^="javascript"]')).toBeNull();
    expect(screen.getByText(/<script>alert\(1\)<\/script>/)).toBeTruthy();
  });

  it('mensagem curta é uma frase sem estrutura', () => {
    expect(ehMensagemCurta('Pronto, abri a conversa.')).toBe(true);
    expect(ehMensagemCurta('linha\noutra')).toBe(false);
    expect(ehMensagemCurta('x'.repeat(200))).toBe(false);
  });
});

describe('estado lembrado', () => {
  beforeEach(() => window.localStorage.clear());
  it('grava e lê; valor quebrado volta ao padrão', () => {
    gravarLembrado(CHAVES_DO_CHAT.lista, true);
    expect(lerLembrado(CHAVES_DO_CHAT.lista, false)).toBe(true);
    window.localStorage.setItem(CHAVES_DO_CHAT.atividade, '{quebrado');
    expect(lerLembrado(CHAVES_DO_CHAT.atividade, false)).toBe(false);
  });
  it('sem armazenamento (bloqueado) não quebra', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(lerLembrado('x', 7)).toBe(7);
  });
});

describe('lista de conversas retrátil', () => {
  const threads = [
    { id: 'a', title: 'Livre', createdAt: '2026-11-02T10:00:00Z', updatedAt: '2026-11-02T10:00:00Z', messageCount: 1, status: 'active' as const },
    { id: 'b', title: 'Do projeto', project: 'k2con', createdAt: '2026-11-02T11:00:00Z', updatedAt: '2026-11-02T11:00:00Z', messageCount: 1, status: 'active' as const },
  ];
  it('o botão chama onRecolher e a pasta fechada fica lembrada ao remontar', () => {
    const onRecolher = vi.fn();
    const props = { threads, activeThreadId: null, onSelectThread: () => {}, onNewThread: () => {}, projetos: [{ slug: 'k2con', nome: 'K2CON', tipo: 'client' }], onRecolher };
    const { unmount } = render(<ChatThreadList {...props} />);
    fireEvent.click(screen.getByTestId('chat-recolher-lista'));
    expect(onRecolher).toHaveBeenCalledOnce();
    expect(screen.getByTestId('thread-item-b')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^K2CON/ }));
    expect(screen.queryByTestId('thread-item-b')).toBeNull();
    unmount();
    render(<ChatThreadList {...props} />);
    expect(screen.queryByTestId('thread-item-b')).toBeNull();
    expect(screen.getByTestId('thread-item-a')).toBeTruthy();
  });
});

describe('camada ativa sem texto fixo', () => {
  it('sem turno e sem modelo informado não inventa modelo nem esforço', () => {
    render(<AgentLayerIndicator layer="manager" model="" />);
    const t = screen.getByTestId('agent-layer-indicator').textContent ?? '';
    expect(t).not.toMatch(/opus|sonnet|haiku|esforço/i);
    expect(t).toContain('modelo informado no primeiro turno');
  });
  it('mostra o que o servidor informou (Haiku, esforço do evento) e a marca de delegado', () => {
    render(<AgentLayerIndicator layer="manager" model="claude-haiku-5-5" effort="medium" delegated />);
    const t = screen.getByTestId('agent-layer-indicator').textContent ?? '';
    expect(t).toContain('claude-haiku-5-5 · esforço medium');
    expect(t).toContain('delegado');
  });
});

describe('frota por camada (dado da API)', () => {
  const ag = (slug: string, kind: string, status: string, extra: Record<string, unknown> = {}) => ({ slug, name: slug, kind, status, ...extra });
  const frota = mapearFrota({
    items: [
      ag('vega', 'panel_agent', 'online'),
      ag('grok-1', 'grok_bot', 'busy', { role: 'machine', current_run: { state: 'running', summary: 'montando a proposta' } }),
      ag('grok-2', 'grok_bot', 'idle'),
      ag('grok-3', 'grok_bot', 'offline'),
      ag('cc-1', 'claude_code', 'busy'),
      ag('vm-1', 'colab', 'error'),
      ag('w-1', 'claude_web', 'online', { surface: 'browser' }),
    ],
    projects: [],
  });
  const manual = mapearManual({ camadas: [{ camada: 'diretor', nome: 'Diretores', narrativa: 'Estações de comando: os Grok Bots que orquestram.' }], itens: [] });

  it('conta por camada com os nomes da frota e põe quem trabalha primeiro', () => {
    const r = resumirFrota(frota, manual);
    expect(r.map((k) => k.nome)).toEqual(['Vega', 'Diretores', 'Gerentes', 'Agentes', 'VMs', 'Workers']);
    const diretores = r.find((k) => k.camada === 'diretor')!;
    expect(diretores).toMatchObject({ trabalhando: 1, noAr: 1, foraDoAr: 1, total: 3 });
    expect(diretores.ativos.map((a) => a.slug)).toEqual(['grok-1', 'grok-2']);
    expect(diretores.narrativa).toBe('Estações de comando');
    expect(r.find((k) => k.camada === 'fabrica')).toMatchObject({ comErro: 1, ativos: [] });
    expect(r.find((k) => k.camada === 'agente')).toMatchObject({ total: 0 });
  });

  it('o alvo do despacho acende a camada certa', () => {
    expect(CAMADA_DO_ALVO).toMatchObject({ grok: 'diretor', claude_code: 'gerente', cursor: 'fabrica', colab: 'fabrica' });
  });
});

describe('listas aninhadas', () => {
  it('marcadores dentro de passo numerado viram lista filha, sem continuar a numeração', () => {
    const { container } = render(<SafeMarkdown content={'1. um\n2. dois\n   - filho a\n   - filho b\n3. três'} />);
    const ol = container.querySelector('ol')!;
    expect(ol.children).toHaveLength(3);
    const filha = ol.children[1]!.querySelector('ul')!;
    expect(filha.querySelectorAll('li')).toHaveLength(2);
    expect(container.querySelectorAll('ol')).toHaveLength(1);
  });
});
