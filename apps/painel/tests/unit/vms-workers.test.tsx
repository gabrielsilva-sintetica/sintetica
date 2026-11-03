// Páginas de VMs e Workers sobre GET compute (contrato docs/integracoes/painel-vms-e-workers.md, exemplos reais):
// o mapeamento não inventa campo, a família da máquina sai do tipo e da via, e as telas mostram o que veio.
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { familiaDaMaquina, mapearComputacao } from '../../features/computacao/compute-api';

const RESPOSTA = {
  generated_at: '2026-10-30T03:00:00Z',
  vms: [
    {
      slug: 'grok-bot-vm-418548245', name: 'grok-bot-vm-418548245', kind: 'cloud_vm', provider: 'xai', via: 'grok', status: 'online',
      host: 'grok-bot-vm-418548245', machine: 'Debian 13, 8 vCPU, 15 GiB', last_seen_at: '2026-10-30T02:58:00Z',
      parent: { slug: 'grok-machine', name: 'Grok Machine', role: 'machine' },
    },
    {
      slug: 'origin-pastas', name: 'Pastas da raiz', kind: 'cursor_cloud', provider: 'cursor', via: 'origin', status: 'busy',
      repo: 'sintetica/sintetica', link: 'https://cursor.com/agents/bc-1',
      parent: { slug: 'painel-a2a-testes-frota', name: 'Testes da frota', role: 'task_bot' }, project: { slug: 'painel-a2a', name: 'Painel A2A' },
      last_run: { state: 'working', summary: 'Listando as pastas da raiz', duration_min: 12.4 },
    },
    {
      slug: 'colab-vm', name: 'VM de processamento pesado', kind: 'colab', provider: 'google', via: 'colab', status: 'idle', gpu: 'T4',
    },
  ],
  colab_sessions: [{ session_name: 'b4-teste-github', runtime: 'cpu', state: 'succeeded', duration_min: 0.2 }],
  workers: [
    {
      slug: 'grok-web-guia', name: 'Grok na guia do Claude', kind: 'grok_web', provider: 'xai', status: 'busy',
      browser: 'navegador embutido do Claude (app desktop)', host: 'PC do Gabriel', tab_url: 'https://grok.com/c/abc',
      parent: { slug: 'claude-code-testes-da-frota', name: 'Claude Code · testes da frota', role: 'hosted' },
      last_message: { direction: 'from_agent', text: 'Pronto: done', at: '2026-10-30T02:50:00Z' },
    },
    { slug: 'gpt-1', name: 'Chat de texto e análise', kind: 'gpt', provider: 'openai', status: 'offline', browser: 'navegador do Grok',
      parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' } },
  ],
};

const dados = mapearComputacao(RESPOSTA);
vi.mock('../../features/computacao/compute-api', async (original) => {
  const m = await original<typeof import('../../features/computacao/compute-api')>();
  return { ...m, useComputacao: () => ({ dados, carregando: false, erro: null, recarregar: vi.fn() }) };
});
vi.mock('../../features/agentes/frota/useFrota', () => ({ useFrota: () => ({ frota: null, carregando: false, erro: null, recarregar: vi.fn() }) }));
vi.mock('../../features/colab/ColabDashboard', () => ({ ColabDashboard: () => <p>painel do Colab</p> }));

const { VmsDashboard } = await import('../../features/vms/VmsDashboard');
const { WorkersDashboard } = await import('../../features/workers/WorkersDashboard');

afterEach(() => vi.clearAllMocks());

describe('GET compute: mapeamento', () => {
  it('traz os campos reais e não inventa os que não vieram', () => {
    const origin = dados.maquinas.find((m) => m.slug === 'origin-pastas')!;
    expect(origin.via).toBe('origin');
    expect(origin.repo).toBe('sintetica/sintetica');
    expect(origin.ultimaExecucao?.duracaoMin).toBe(12.4);
    expect(origin.gpu).toBeNull();
    const w = dados.workers[0]!;
    expect(w.navegador).toBe('navegador embutido do Claude (app desktop)');
    expect(w.ultimaMensagem).toEqual({ volta: true, texto: 'Pronto: done', em: '2026-10-30T02:50:00Z' });
    expect(dados.sessoesDoColab[0]!.nome).toBe('b4-teste-github');
  });

  it('família pela via e pelo tipo (o Origin é Cursor, mas aparece à parte)', () => {
    expect(dados.maquinas.map(familiaDaMaquina)).toEqual(['grok', 'origin', 'colab']);
    expect(familiaDaMaquina({ tipo: 'terminal', via: 'cli' })).toBe('cli');
    expect(familiaDaMaquina({ tipo: 'cloud_vm', via: 'vps' })).toBe('vps');
    expect(familiaDaMaquina({ tipo: 'cursor_cloud', via: 'api' })).toBe('cursor');
  });
});

describe('Páginas', () => {
  it('VMs: máquina, via, ficha, execução e filtro por família', () => {
    render(<VmsDashboard />);
    expect(screen.getByText('grok-bot-vm-418548245', { selector: 'h3' })).toBeTruthy();
    expect(screen.getByText(/Debian 13, 8 vCPU, 15 GiB/)).toBeTruthy();
    expect(screen.getByText('Origin do Cursor · pelo Origin')).toBeTruthy();
    expect(screen.getByText('Listando as pastas da raiz')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Google Colab \(1\)/ }));
    expect(screen.queryByText('Pastas da raiz')).toBeNull();
    expect(screen.getByText(/GPU T4/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Sessões do Colab e CUs/ }));
    expect(screen.getByText('painel do Colab')).toBeTruthy();
  });

  it('Workers: agrupados pelo navegador gravado, com guia, máquina e comandante', () => {
    render(<WorkersDashboard />);
    expect(screen.getByText('Grok na guia do Claude')).toBeTruthy();
    expect(screen.getByText(/PC do Gabriel/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Abrir a guia/ }).getAttribute('href')).toBe('https://grok.com/c/abc');
    fireEvent.click(screen.getByRole('button', { name: /navegador do Grok \(1\)/ }));
    expect(screen.queryByText('Grok na guia do Claude')).toBeNull();
    expect(screen.getByText('Chat de texto e análise')).toBeTruthy();
  });
});
