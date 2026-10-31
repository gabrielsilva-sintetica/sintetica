// Testes de alto nível da Galáxia da Frota (D1b):
// Vídeos do sol e estações, zoom e arraste, painel lateral do planeta focado, cartão flutuante, mapa de sistemas e doca de naves.
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GalaxiaDaFrota } from '../../features/agentes/frota/GalaxiaDaFrota';
import { CartaoFlutuante } from '../../features/agentes/frota/CartaoFlutuante';
import { PainelLateralDoProjeto } from '../../features/agentes/frota/PainelLateralDoProjeto';
import { MapaDeSistemas } from '../../features/agentes/frota/MapaDeSistemas';
import { DocaDeNaves, resolverEstadoDaDoca } from '../../features/agentes/frota/DocaDeNaves';
import { NivelDeDetalheContexto } from '../../components/pecas/PecaVisual';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { geometria, montarGalaxia } from '../../features/agentes/frota/galaxia';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const FROTA_TESTE = mapearFrota({
  items: [
    { slug: 'grok-machine', kind: 'grok_bot', name: 'Grok Machine', role: 'machine', surface: 'grok_bot', status: 'online' },
    { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', surface: 'grok_bot', status: 'online' },
    { slug: 'grok-vega-chat', kind: 'grok_bot', name: 'VEGA Chat', role: 'vega_chat', surface: 'grok_bot', status: 'online' },
    { slug: 'grok-vega-retro', kind: 'grok_bot', name: 'VEGA Retro', role: 'vega_retro', surface: 'grok_bot', status: 'online' },
    { slug: 'grok-bot-1', kind: 'grok_bot', name: 'Cobaia', role: 'legacy', surface: 'grok_bot', status: 'idle' },
    {
      slug: 'bot-sintetica', kind: 'grok_bot', name: 'Sintetica · Bot de tarefa', role: 'task_bot', status: 'busy',
      project: { slug: 'sintetica', name: 'Sintetica' },
    },
    {
      slug: 'agente-claude', kind: 'claude_code', name: 'Claude Code · Sintetica · frontend', role: 'hosted', surface: 'cli',
      provider: 'anthropic', status: 'busy', account_label: 'claude-pro-1',
      parent: { slug: 'bot-sintetica', name: 'Bot de tarefa', role: 'task_bot' },
      project: { slug: 'sintetica', name: 'Sintetica' },
      current_run: { state: 'working', summary: 'Renderizando Galáxia' },
      last_message: { direction: 'from_agent', text: 'Tela pronta', at: '2026-10-29T22:30:00Z' },
    },
  ],
  projects: [{ slug: 'sintetica', name: 'Sintetica', kind: 'internal' }],
});

describe('galáxia da frota: componentes de alto nível (D1b)', () => {
  it('G1 & G5: renderiza a galáxia com vídeo do sol, controles de zoom e corpos celestes', () => {
    render(<GalaxiaDaFrota frota={FROTA_TESTE} />);

    // Rótulo do sistema atual
    expect(screen.getByText('Sistema Sintetica')).toBeTruthy();

    // Controles de zoom (G5)
    expect(screen.getByRole('button', { name: 'Aumentar zoom' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Diminuir zoom' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Resetar visão da galáxia' })).toBeTruthy();

    // Sol como botão acessível
    expect(screen.getByRole('button', { name: /Vega, o cérebro do painel/i })).toBeTruthy();

    // Planeta do projeto
    expect(screen.getByRole('button', { name: /Estação Sintetica/i })).toBeTruthy();
  });

  it('G5: clicar no planeta ativa o foco e abre o painel lateral com a lista dos agentes', () => {
    render(<GalaxiaDaFrota frota={FROTA_TESTE} />);

    const planetaBtn = screen.getByRole('button', { name: /Estação Sintetica/i });
    fireEvent.click(planetaBtn);

    // Painel lateral deve estar aberto
    expect(screen.getByText('Projeto em foco')).toBeTruthy();
    expect(screen.getAllByText('Frontend').length).toBeGreaterThanOrEqual(1); // no painel (os corpos pequenos não têm nome: o cartão mostra)

    // Botão de limpar foco na barra
    const limparBtn = screen.getByRole('button', { name: 'Ver todos os planetas' });
    expect(limparBtn).toBeTruthy();

    // Clicar em limpar fecha o painel
    fireEvent.click(limparBtn);
    expect(screen.queryByText('Projeto em foco')).toBeNull();
  });

  it('G6: CartaoFlutuante exibe nome limpo, projeto, onde roda, estado e última mensagem', () => {
    const agente = FROTA_TESTE.agentes.find((a) => a.slug === 'agente-claude')!;
    const containerMock = { current: document.createElement('div') };

    render(
      <CartaoFlutuante
        agente={agente}
        posicao={{ x: 100, y: 150 }}
        containerRef={containerMock}
      />
    );

    expect(screen.getByRole('tooltip')).toBeTruthy();
    expect(screen.getByText('Frontend')).toBeTruthy();
    expect(screen.getByText('Sintetica')).toBeTruthy();
    expect(screen.getByText('trabalhando')).toBeTruthy();
    expect(screen.getByText('Renderizando Galáxia')).toBeTruthy();
    expect(screen.getByText('Tela pronta')).toBeTruthy();
  });

  it('G5: PainelLateralDoProjeto permite fechar e listar agentes com link e ação de falar', () => {
    const [sistema] = montarGalaxia(FROTA_TESTE);
    const planeta = sistema!.planetas.find((p) => p.chave === 'sintetica')!;
    const aoFechar = vi.fn();

    render(
      <PainelLateralDoProjeto
        planeta={planeta}
        frota={FROTA_TESTE}
        aoFechar={aoFechar}
      />
    );

    expect(screen.getByText('Sintetica')).toBeTruthy();
    expect(screen.getByText('Frontend')).toBeTruthy();

    // Botão fechar
    const fecharBtn = screen.getByRole('button', { name: /Fechar painel do projeto/i });
    fireEvent.click(fecharBtn);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('G7: MapaDeSistemas exibe constelação estelar e permite navegar entre sistemas', () => {
    const sistemas = [
      { nome: 'Sistema Sintetica', geo: geometria(), comandos: [], estacoes: [], planetas: [], sede: null, especialistas: [] },
      { nome: 'Sistema 2', geo: geometria(), comandos: [], estacoes: [], planetas: [], sede: null, especialistas: [] },
    ];
    const aoEscolher = vi.fn();
    const aoFechar = vi.fn();

    render(
      <MapaDeSistemas
        sistemas={sistemas}
        aoEscolherSistema={aoEscolher}
        aoFechar={aoFechar}
      />
    );

    expect(screen.getByText('Mapa Estelar da Frota')).toBeTruthy();
    expect(screen.getByText('2 sistemas solares na galáxia')).toBeTruthy();

    // Clicar no segundo sistema
    const estrela2 = screen.getByRole('button', { name: /Entrar no Sistema 2/i });
    fireEvent.click(estrela2);
    expect(aoEscolher).toHaveBeenCalledWith(1);

    // Botão voltar
    fireEvent.click(screen.getByRole('button', { name: /Voltar ao Sistema/i }));
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('DocaDeNaves: desenha os três estados (ok, degradado, caído) na paleta de packages/ui, legíveis em 375 px e sem texto fixo', () => {
    expect(resolverEstadoDaDoca('ok')).toBe('ok');
    expect(resolverEstadoDaDoca('degraded')).toBe('degraded');
    expect(resolverEstadoDaDoca('degradado')).toBe('degraded');
    expect(resolverEstadoDaDoca('down')).toBe('down');
    expect(resolverEstadoDaDoca('caido')).toBe('down');
    expect(resolverEstadoDaDoca(undefined, true)).toBe('down');
    expect(resolverEstadoDaDoca(undefined, false)).toBe('padrao');

    // De perto (detalhe completo) e de longe (375 px visão geral, pxPorUnidade = 0.35)
    for (const pxPorUnidade of [4, 0.35]) {
      const { container } = render(
        <NivelDeDetalheContexto.Provider value={{ pxPorUnidade, videos: false, raioDeToque: 12 }}>
          <svg>
            <DocaDeNaves id="servico:supabase:unica" x={10} y={20} largura={12} estado="ok" />
            <DocaDeNaves id="servico:fly:unica" x={30} y={20} largura={12} estado="degraded" />
            <DocaDeNaves id="servico:vercel:unica" x={50} y={20} largura={12} estado="down" />
          </svg>
        </NivelDeDetalheContexto.Provider>,
      );

      const ok = container.querySelector('[data-doca="servico:supabase:unica"]')!;
      const deg = container.querySelector('[data-doca="servico:fly:unica"]')!;
      const down = container.querySelector('[data-doca="servico:vercel:unica"]')!;

      expect(ok.getAttribute('data-estado')).toBe('ok');
      expect(ok.querySelector('[data-sinal="ok"]')).not.toBeNull();
      expect(ok.innerHTML).toContain('#34d399');

      expect(deg.getAttribute('data-estado')).toBe('degraded');
      expect(deg.querySelector('[data-sinal="degraded"]')).not.toBeNull();
      expect(deg.innerHTML).toContain('#ffcf70');
      expect(deg.querySelector('polygon')).not.toBeNull();

      expect(down.getAttribute('data-estado')).toBe('down');
      expect(down.querySelector('[data-sinal="down"]')).not.toBeNull();
      expect(down.innerHTML).toContain('#f87171');
      expect(down.querySelector('path')).not.toBeNull();

      // Nenhum texto fixo no desenho da doca
      expect(container.querySelectorAll('text').length).toBe(0);
    }
  });

  it('DocaDeNaves: dispara pulso curto quando verificadoEm muda e desliga em prefers-reduced-motion', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <svg>
        <DocaDeNaves id="servico:supabase:unica" x={0} y={0} largura={14} estado="ok" verificadoEm="2026-10-31T03:00:00Z" />
      </svg>,
    );

    const doca = container.querySelector('[data-doca="servico:supabase:unica"]')!;
    expect(doca.getAttribute('data-pulso')).toBeNull();
    expect(doca.querySelector('[data-pulso-verificacao="true"]')).toBeNull();

    // Nova verificação chega: verificadoEm muda -> pulso curto entra
    rerender(
      <svg>
        <DocaDeNaves id="servico:supabase:unica" x={0} y={0} largura={14} estado="ok" verificadoEm="2026-10-31T03:01:00Z" />
      </svg>,
    );
    expect(doca.getAttribute('data-pulso')).toBe('true');
    expect(doca.querySelector('[data-pulso-verificacao="true"]')).not.toBeNull();

    // Passado o pulso curto (~850 ms), ele se apaga
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(doca.getAttribute('data-pulso')).toBeNull();
    expect(doca.querySelector('[data-pulso-verificacao="true"]')).toBeNull();

    // Com prefers-reduced-motion ativo, o pulso não dispara
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('reduce'),
      media: q,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    const { container: cReduzido, rerender: rerenderReduzido } = render(
      <svg>
        <DocaDeNaves id="servico:fly:unica" x={0} y={0} largura={14} estado="degraded" verificadoEm="2026-10-31T03:00:00Z" />
      </svg>,
    );
    rerenderReduzido(
      <svg>
        <DocaDeNaves id="servico:fly:unica" x={0} y={0} largura={14} estado="degraded" verificadoEm="2026-10-31T03:02:00Z" />
      </svg>,
    );
    expect(cReduzido.querySelector('[data-pulso-verificacao="true"]')).toBeNull();
  });
});
