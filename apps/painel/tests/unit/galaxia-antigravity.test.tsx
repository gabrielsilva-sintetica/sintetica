// Testes de alto nível da Galáxia da Frota (D1b):
// Vídeos do sol e estações, zoom e arraste, painel lateral do planeta focado, cartão flutuante e mapa de sistemas.
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GalaxiaDaFrota } from '../../features/agentes/frota/GalaxiaDaFrota';
import { CartaoFlutuante } from '../../features/agentes/frota/CartaoFlutuante';
import { PainelLateralDoProjeto } from '../../features/agentes/frota/PainelLateralDoProjeto';
import { MapaDeSistemas } from '../../features/agentes/frota/MapaDeSistemas';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { geometria, montarGalaxia } from '../../features/agentes/frota/galaxia';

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
});
