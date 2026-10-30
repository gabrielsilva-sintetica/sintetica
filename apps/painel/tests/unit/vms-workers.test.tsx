import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { VmsDashboard, ehVM, categoriaDaVM } from '../../features/vms/VmsDashboard';
import { WorkersDashboard, ehWorker, categoriaDoWorker } from '../../features/workers/WorkersDashboard';

afterEach(() => vi.restoreAllMocks());

const MOCK_FROTA_RAW = {
  items: [
    {
      slug: 'grok-machine',
      kind: 'grok_bot',
      name: 'Grok Machine',
      role: 'machine',
      surface: 'grok_bot',
      status: 'online',
    },
    {
      slug: 'colab-gpu-t4-k2',
      kind: 'colab',
      name: 'Google Colab · K2CON · GPU T4',
      role: 'hosted',
      surface: 'colab_vm',
      provider: 'google',
      status: 'busy',
      external_ref: 'https://colab.research.google.com/drive/12345',
      parent: { slug: 'grok-machine', name: 'Grok Machine', role: 'machine' },
      project: { slug: 'k2con', name: 'K2CON' },
      current_run: { state: 'running', summary: 'Fine-tuning do modelo de pagamentos', branch: 'feat/pagamentos' },
      last_seen_at: '2026-10-30T01:00:00Z',
    },
    {
      slug: 'cursor-cloud-1',
      kind: 'cursor_cloud',
      name: 'Cursor Cloud Agent · Sintetica · Backend',
      role: 'hosted',
      surface: 'cloud_vm',
      provider: 'cursor',
      status: 'online',
      external_ref: 'https://cursor.com/agent/abc',
      parent: { slug: 'grok-machine', name: 'Grok Machine', role: 'machine' },
      project: { slug: 'sintetica', name: 'Sintetica' },
      current_run: { state: 'idle', summary: 'Indexando repositório', branch: 'main' },
      last_seen_at: '2026-10-30T01:10:00Z',
    },
    {
      slug: 'origin-vm-instance',
      kind: 'cloud_vm',
      name: 'Origin Instance · Infra',
      role: 'hosted',
      surface: 'cloud_vm',
      provider: 'origin',
      status: 'online',
      external_ref: 'https://origin.cursor.com/vm/inst-999',
      last_seen_at: '2026-10-30T01:12:00Z',
    },
    {
      slug: 'worker-grok-browser-1',
      kind: 'grok_web',
      name: 'Grok Browser · Automação Portal',
      role: 'hosted',
      surface: 'browser',
      provider: 'xai',
      status: 'busy',
      account_label: 'grok-enterprise-1',
      external_ref: 'https://x.com/i/grok',
      parent: { slug: 'grok-machine', name: 'Grok Machine', role: 'machine' },
      project: { slug: 'k2con', name: 'K2CON' },
      current_run: { state: 'running', summary: 'Navegando formulário de homologação' },
      last_message: { direction: 'from_agent', text: 'Formulário preenchido com sucesso.', at: '2026-10-30T01:14:00Z' },
      last_seen_at: '2026-10-30T01:14:00Z',
    },
    {
      slug: 'worker-claude-web-1',
      kind: 'claude_web',
      name: 'Claude · Sessão Web · Relatórios',
      role: 'hosted',
      surface: 'browser',
      provider: 'anthropic',
      status: 'online',
      account_label: 'claude-pro-team',
      external_ref: 'https://claude.ai/chat/456',
      parent: { slug: 'grok-machine', name: 'Grok Machine', role: 'machine' },
      last_message: { direction: 'to_agent', text: 'Gere o resumo de encerramento.', at: '2026-10-30T01:10:00Z' },
      last_seen_at: '2026-10-30T01:10:00Z',
    },
    {
      slug: 'worker-gemini-web-1',
      kind: 'gemini_web',
      name: 'Gemini · Análise de Documentos',
      role: 'hosted',
      surface: 'browser',
      provider: 'google',
      status: 'idle',
      account_label: 'gemini-advanced',
      external_ref: 'https://gemini.google.com/app',
      last_seen_at: '2026-10-30T00:50:00Z',
    },
  ],
  projects: [
    { slug: 'k2con', name: 'K2CON' },
    { slug: 'sintetica', name: 'Sintetica' },
  ],
};

const FROTA_MAPEADA = mapearFrota(MOCK_FROTA_RAW);

vi.mock('../../features/agentes/frota/useFrota', () => ({
  useFrota: () => ({
    frota: FROTA_MAPEADA,
    carregando: false,
    erro: null,
    recarregar: vi.fn(),
  }),
}));

// Mock do ColabDashboard para a aba de jobs
vi.mock('../../features/colab/ColabDashboard', () => ({
  ColabDashboard: () => <div data-testid="colab-dashboard-mock">Mock do Colab Dashboard</div>,
}));

describe('VMs Dashboard & lógica de classificação', () => {
  it('classifica VMs e categorias corretamente', () => {
    const colabVm = FROTA_MAPEADA.agentes.find((a) => a.slug === 'colab-gpu-t4-k2')!;
    const cursorVm = FROTA_MAPEADA.agentes.find((a) => a.slug === 'cursor-cloud-1')!;
    const originVm = FROTA_MAPEADA.agentes.find((a) => a.slug === 'origin-vm-instance')!;
    const browserWorker = FROTA_MAPEADA.agentes.find((a) => a.slug === 'worker-grok-browser-1')!;

    expect(ehVM(colabVm)).toBe(true);
    expect(categoriaDaVM(colabVm)).toBe('colab');

    expect(ehVM(cursorVm)).toBe(true);
    expect(categoriaDaVM(cursorVm)).toBe('cursor');

    expect(ehVM(originVm)).toBe(true);
    expect(categoriaDaVM(originVm)).toBe('origin');

    expect(ehVM(browserWorker)).toBe(false);
  });

  it('renderiza os cartões de VM e estatísticas', () => {
    render(<VmsDashboard />);

    // Header & stats
    expect(screen.getByRole('heading', { level: 1, name: 'Máquinas Virtuais' })).toBeTruthy();
    expect(screen.getByText('Total de VMs')).toBeTruthy();
    expect(screen.getAllByText('Google Colab').length).toBeGreaterThan(0);
    expect(screen.getByText('Cursor & Origin')).toBeTruthy();

    // VM names rendered (via clean display names)
    expect(screen.getByText(/GPU T4/i)).toBeTruthy();
    expect(screen.getByText(/Backend/i)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: /Infra/i })).toBeTruthy();

    // Execution summary
    expect(screen.getByText('Fine-tuning do modelo de pagamentos')).toBeTruthy();
  });

  it('permite filtrar por categoria e acessar aba de jobs do Colab', () => {
    render(<VmsDashboard />);

    // Filtra por Google Colab
    const botaoColab = screen.getByRole('tab', { name: /Google Colab/i });
    fireEvent.click(botaoColab);
    expect(screen.getByText(/GPU T4/i)).toBeTruthy();
    expect(screen.queryByText(/Backend/i)).toBeNull();

    // Clica em Sessões Colab & CUs
    const botaoJobs = screen.getByRole('tab', { name: /Sessões Colab & CUs/i });
    fireEvent.click(botaoJobs);
    expect(screen.getByTestId('colab-dashboard-mock')).toBeTruthy();
  });
});

describe('Workers Dashboard & lógica de classificação', () => {
  it('classifica Workers e navegadores corretamente', () => {
    const colabVm = FROTA_MAPEADA.agentes.find((a) => a.slug === 'colab-gpu-t4-k2')!;
    const grokWorker = FROTA_MAPEADA.agentes.find((a) => a.slug === 'worker-grok-browser-1')!;
    const claudeWorker = FROTA_MAPEADA.agentes.find((a) => a.slug === 'worker-claude-web-1')!;
    const geminiWorker = FROTA_MAPEADA.agentes.find((a) => a.slug === 'worker-gemini-web-1')!;

    expect(ehWorker(colabVm)).toBe(false);

    expect(ehWorker(grokWorker)).toBe(true);
    expect(categoriaDoWorker(grokWorker)).toBe('grok');

    expect(ehWorker(claudeWorker)).toBe(true);
    expect(categoriaDoWorker(claudeWorker)).toBe('claude');

    expect(ehWorker(geminiWorker)).toBe(true);
    expect(categoriaDoWorker(geminiWorker)).toBe('outros');
  });

  it('renderiza os cartões de Worker, contas e mensagens', () => {
    render(<WorkersDashboard />);

    // Header & stats
    expect(screen.getByRole('heading', { level: 1, name: 'Workers & Sessões Web' })).toBeTruthy();
    expect(screen.getByText('Total de Workers')).toBeTruthy();
    expect(screen.getByText('Contas Ativas')).toBeTruthy();

    // Accounts rendered
    expect(screen.getByText('grok-enterprise-1')).toBeTruthy();
    expect(screen.getByText('claude-pro-team')).toBeTruthy();
    expect(screen.getByText('gemini-advanced')).toBeTruthy();

    // Last messages
    expect(screen.getByText('Formulário preenchido com sucesso.')).toBeTruthy();
    expect(screen.getByText('Gere o resumo de encerramento.')).toBeTruthy();
  });

  it('permite filtrar por navegador (Grok, Claude, Outros)', () => {
    render(<WorkersDashboard />);

    // Filtra por Claude Embedded
    const botaoClaude = screen.getByRole('tab', { name: /Claude Embedded/i });
    fireEvent.click(botaoClaude);

    expect(screen.getByText('claude-pro-team')).toBeTruthy();
    expect(screen.queryByText('grok-enterprise-1')).toBeNull();
    expect(screen.queryByText('gemini-advanced')).toBeNull();

    // Filtra por Outros Navegadores
    const botaoOutros = screen.getByRole('tab', { name: /Outros Navegadores/i });
    fireEvent.click(botaoOutros);

    expect(screen.getByText('gemini-advanced')).toBeTruthy();
    expect(screen.queryByText('claude-pro-team')).toBeNull();
  });
});
