// Controles da galáxia (2026-10-30): grupos que recolhem e lembram o estado, e os links "Ver no mapa do Spider".
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GalaxiaDaFrota } from '../../features/agentes/frota/GalaxiaDaFrota';
import { CartaoFlutuante } from '../../features/agentes/frota/CartaoFlutuante';
import { PainelLateralDoProjeto } from '../../features/agentes/frota/PainelLateralDoProjeto';
import { GrupoRetratil } from '../../features/agentes/frota/HudDaGalaxia';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { montarGalaxia } from '../../features/agentes/frota/galaxia';
import { buscarNaGalaxia, corposDoSistema } from '../../features/agentes/frota/busca-galaxia';

const FROTA = mapearFrota({
  items: [
    { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', status: 'online' },
    {
      slug: 'agente-claude', kind: 'claude_code', name: 'Claude Code · Sintetica · frontend', role: 'hosted', camada: 'gerente', status: 'busy',
      parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' }, project: { slug: 'sintetica', name: 'Sintetica' },
    },
  ],
  projects: [{ slug: 'sintetica', name: 'Sintetica', kind: 'client' }],
});

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe('controles que recolhem', () => {
  it('o grupo abre e recolhe, e o estado fica lembrado', () => {
    const { unmount } = render(
      <GrupoRetratil chave="teste" titulo="Grupo de teste">
        <button type="button">dentro</button>
      </GrupoRetratil>,
    );
    expect(screen.getByRole('button', { name: 'dentro' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Grupo de teste/ }));
    expect(screen.queryByRole('button', { name: 'dentro' })).toBeNull();
    expect(window.localStorage.getItem('sintetica.galaxia.hud.teste')).toBe('fechado');
    unmount();
    // ao voltar, abre como ficou
    render(
      <GrupoRetratil chave="teste" titulo="Grupo de teste">
        <button type="button">dentro</button>
      </GrupoRetratil>,
    );
    expect(screen.queryByRole('button', { name: 'dentro' })).toBeNull();
    expect(screen.getByRole('button', { name: /Grupo de teste/ }).getAttribute('aria-expanded')).toBe('false');
  });

  it('sem armazenamento no navegador a tela abre no padrão e não quebra', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage')!;
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('bloqueado');
      },
    });
    try {
      render(
        <GrupoRetratil chave="x" titulo="Sem memória">
          <span>conteúdo</span>
        </GrupoRetratil>,
      );
      expect(screen.getByText('conteúdo')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Sem memória/ }));
      expect(screen.queryByText('conteúdo')).toBeNull();
    } finally {
      Object.defineProperty(window, 'localStorage', original);
    }
  });

  it('os nomes ficam desligados por padrão (só aparecem com o mouse, o foco ou a proximidade)', () => {
    render(<GalaxiaDaFrota frota={FROTA} />);
    fireEvent.click(screen.getAllByRole('button', { name: /Camadas/ }).find((b) => b.hasAttribute('aria-expanded'))!);
    expect(screen.getByRole('button', { name: 'Nomes' }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('button', { name: 'Órbitas' }).getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('svg[data-sem~="sem-nomes"]')).toBeTruthy();
  });

  it('a galáxia tem todos os grupos de controles retráteis', () => {
    render(<GalaxiaDaFrota frota={FROTA} />);
    for (const nome of [/Navegação/, /Buscar/, /Camadas/, /Minimapa/, /Como ler a galáxia/]) {
      const cabeca = screen.getAllByRole('button', { name: nome }).find((b) => b.hasAttribute('aria-expanded'));
      expect(cabeca, String(nome)).toBeTruthy();
    }
    // recolher a navegação esconde o zoom
    expect(screen.getByRole('button', { name: 'Aumentar zoom' })).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: /Navegação/ }).find((b) => b.hasAttribute('aria-expanded'))!);
    expect(screen.queryByRole('button', { name: 'Aumentar zoom' })).toBeNull();
  });
});

describe('Ver no mapa do Spider', () => {
  it('o cartão do agente leva ao mapa do Spider focado nele', () => {
    const agente = FROTA.agentes.find((a) => a.slug === 'agente-claude')!;
    render(<CartaoFlutuante agente={agente} posicao={{ x: 10, y: 10 }} containerRef={{ current: document.createElement('div') }} hrefDoSpider="/spider?foco=agente-claude" />);
    const link = screen.getByRole('link', { name: /Ver no mapa do Spider/ });
    expect(link.getAttribute('href')).toBe('/spider?foco=agente-claude');
  });

  it('o painel do projeto leva ao mapa do Spider focado no projeto', () => {
    const [s] = montarGalaxia(FROTA);
    const planeta = s!.planetas.find((p) => p.chave === 'sintetica')!;
    render(<PainelLateralDoProjeto planeta={planeta} frota={FROTA} aoFechar={() => undefined} />);
    const link = screen.getByRole('link', { name: /Ver no mapa do Spider/ });
    expect(link.getAttribute('href')).toBe('/spider?foco=sintetica');
  });
});

describe('busca das estações de serviço pelo estado da conexão', () => {
  const FROTA_COM_SEDE = mapearFrota({
    items: [
      { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', status: 'online' },
      {
        slug: 'painel-cc', kind: 'claude_code', name: 'Claude Code · Painel', role: 'hosted', camada: 'gerente', status: 'busy',
        parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' }, project: { slug: 'painel-a2a', name: 'Painel A2A' },
      },
    ],
    projects: [{ slug: 'painel-a2a', name: 'Painel A2A', kind: 'internal' }],
  });
  const [sistema] = montarGalaxia(FROTA_COM_SEDE);
  const conexoes = new Map([
    ['supabase', { status: 'ok' as const, latenciaMs: 39, verificadoEm: null }],
    ['fly', { status: 'down' as const, latenciaMs: null, verificadoEm: null }],
    ['vercel', { status: 'degraded' as const, latenciaMs: 1200, verificadoEm: null }],
  ]);
  const corpos = corposDoSistema(sistema!, conexoes);

  it('o sub leva o estado e a latência', () => {
    expect(corpos.find((c) => c.id === 'servico:supabase')?.sub).toMatch(/^Estação da sede · ok · 39 ms/);
  });

  it('"caído" e "degradado" acham a estação com problema', () => {
    expect(buscarNaGalaxia(corpos, 'caído').map((a) => a.id)).toEqual(['servico:fly']);
    expect(buscarNaGalaxia(corpos, 'caido').map((a) => a.id)).toEqual(['servico:fly']);
    expect(buscarNaGalaxia(corpos, 'degradado').map((a) => a.id)).toEqual(['servico:vercel']);
  });

  it('sem as conexões carregadas, o sub fica como era', () => {
    const sem = corposDoSistema(sistema!).find((c) => c.id === 'servico:fly');
    expect(sem?.sub).toMatch(/^Estação da sede · API do painel/);
  });
});
