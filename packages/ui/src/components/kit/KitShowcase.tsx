'use client';

import React, { useState } from 'react';
import { Button } from '../primitives/Button';
import { Input } from '../primitives/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../primitives/Card';
import { Badge } from '../primitives/Badge';
import { StatusDot, Pulse } from '../primitives/StatusDot';
import { Tabs, TabsList, TabTrigger, TabContent } from '../primitives/Tabs';
import { Dialog } from '../primitives/Dialog';
import { Sheet } from '../primitives/Sheet';
import { Tooltip } from '../primitives/Tooltip';
import { ToastProvider, useToast } from '../primitives/Toast';
import { Skeleton } from '../primitives/Skeleton';
import { EmptyState } from '../primitives/EmptyState';
import { DataTable } from '../primitives/DataTable';
import { PageHeader } from '../primitives/PageHeader';
import { FilterBar, ActiveFilter } from '../primitives/FilterBar';
import { ErrorState } from '../primitives/ErrorState';
import { StatTile } from '../primitives/StatTile';
import { LiveBadge } from '../primitives/LiveBadge';
import { SynthesisCanvas } from '../canvas/SynthesisCanvas';
import { LatticeCanvas } from '../canvas/LatticeCanvas';
import { DotField } from '../canvas/DotField';
import { AgentOrbit } from '../canvas/AgentOrbit';
import { SplitText } from '../canvas/SplitText';
import { Marquee } from '../canvas/Marquee';
import { Counter } from '../canvas/Counter';
import { Emblem } from '../canvas/Emblem';
import { LiveFeed, FeedEvent } from '../shell/LiveFeed';
import { ConfirmCard, ConfirmAction } from '../shell/ConfirmCard';
import { KanbanColumn } from '../shell/KanbanColumn';

function KitContent() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([
    { key: 'status', label: 'Estado', value: 'running', displayValue: 'Executando' },
    { key: 'agente', label: 'Agente', value: 'claude', displayValue: 'Claude Code' },
  ]);

  const mockEvents: FeedEvent[] = [
    {
      seq: 101,
      type: 'tarefa',
      source: 'Claude Code A',
      summary: 'Execução de teste de regressão iniciada no pacote de contratos.',
      timestamp: new Date().toISOString(),
      status: 'accent',
    },
    {
      seq: 102,
      type: 'batimento',
      source: 'Grok Bot',
      summary: 'Batimento de vida recebido da máquina local com status saudável.',
      timestamp: new Date().toISOString(),
      status: 'ok',
    },
  ];

  const mockAction: ConfirmAction = {
    id: 'act_0982',
    agent: 'Antigravity A5',
    action: 'Criação de worktree em disco',
    description: 'Criar pasta isolada de trabalho em C:\\dev\\Sintetica-wt\\painel-ui-base.',
    createdAt: new Date().toISOString(),
    riskLevel: 'médio',
  };

  const sampleTableData = [
    { id: '1', agente: 'Claude Code A', papel: 'Desenvolvedor Worker', estado: 'Ativo', runs: '14' },
    { id: '2', agente: 'Grok Bot', papel: 'Automação Contínua', estado: 'Aguardando', runs: '8' },
    { id: '3', agente: 'Antigravity', papel: 'Interface e Front-End', estado: 'Ativo', runs: '23' },
    { id: '4', agente: 'Cursor Cloud', papel: 'Correções Rápidas', estado: 'Offline', runs: '5' },
  ];

  return (
    <div style={{ padding: 'clamp(var(--pad-sm), 4vw, var(--pad-xl))', maxWidth: '1200px', margin: '0 auto', color: '#fff', width: '100%', minWidth: 0, overflowX: 'clip' }}>
      {/* 0. Cabeçalho Padronizado com PageHeader */}
      <PageHeader
        title="Sistema de Design Sintetica"
        description="Vitrine viva com todos os componentes primitivos, de movimento e de dados para a estrutura A2A."
        breadcrumbs={[
          { label: 'Painel', href: '/' },
          { label: 'Kit de Componentes' },
        ]}
        badge={<Badge variant="accent">@painel/ui • Onda B</Badge>}
        primaryAction={
          <Button
            variant="primary"
            size="md"
            onClick={() =>
              toast({
                title: 'Ação confirmada',
                description: 'Componente acionado com sucesso na vitrine.',
                variant: 'ok',
              })
            }
          >
            Ação Primária Única
          </Button>
        }
      />

      {/* 1. StatTiles e Métricas com Sparklines */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          1. Cartões de Métricas (StatTiles com Sparkline Acessível)
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 'var(--pad-md)' }}>
          <StatTile
            title="Consumo de Tokens"
            value="1.84M"
            delta={{ value: "+18% vs ontem", trend: "up" }}
            subtitle="78% sob teto diário"
            sparklineData={[1.1, 1.3, 1.2, 1.5, 1.4, 1.7, 1.84]}
            glass
            glow
          />
          <StatTile
            title="Economia por Cache"
            value="R$ 145,20"
            delta={{ value: "92% hit rate", trend: "up" }}
            subtitle="Prompt caching da Anthropic"
            sparklineData={[60, 80, 95, 110, 130, 145.2]}
          />
          <StatTile
            title="Tempo Médio por Ação"
            value="420ms"
            delta={{ value: "-45ms", trend: "down" }}
            subtitle="API Rust + Fly.io"
            sparklineData={[520, 490, 460, 480, 440, 420]}
          />
        </div>
      </section>

      {/* 2. Barra de Filtros com Gaveta Mobile e Chips */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          2. Barra de Filtros Responsiva (FilterBar)
        </h2>
        <FilterBar
          activeFilters={activeFilters}
          onRemoveFilter={(k) => setActiveFilters((prev) => prev.filter((f) => f.key !== k))}
          onClearAll={() => setActiveFilters([])}
          totalResults={24}
        >
          <div style={{ display: 'flex', gap: 'var(--pad-xs)', flexWrap: 'wrap', alignItems: 'center' }}>
            <Input placeholder="Buscar por termo ou ID..." style={{ width: '240px' }} />
            <Button variant="secondary" size="sm">Filtrar por Agente</Button>
            <Button variant="secondary" size="sm">Filtrar por Período</Button>
          </div>
        </FilterBar>
      </section>

      {/* 3. DataTable Responsiva com Modo Cartão e Coluna Fixa */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          3. Tabela de Dados Responsiva (DataTable com Container Query)
        </h2>
        <DataTable
          columns={[
            { key: 'agente', header: 'Agente', width: '220px' },
            { key: 'papel', header: 'Papel Operacional', width: '240px' },
            { key: 'estado', header: 'Estado', width: '140px', render: (r) => <Badge variant={r.estado === 'Ativo' ? 'ok' : 'neutral'}>{r.estado}</Badge> },
            { key: 'runs', header: 'Execuções', width: '120px' },
          ]}
          data={sampleTableData}
          keyExtractor={(r) => r.id}
        />
      </section>

      {/* 4. Estados Vazios Tipados (EmptyState) com Ilustrações da A6 */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          4. Estados Vazios Tipados (EmptyState)
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 'var(--pad-md)' }}>
          <EmptyState
            type="primeiro-uso"
            title="Primeiro uso"
            description="Nenhuma tarefa criada. Inicie um pacote de trabalho."
            actionLabel="Criar tarefa"
            onAction={() => alert('Criar')}
          />
          <EmptyState
            type="sem-resultados"
            title="Sem resultados"
            description="Nenhum registro corresponde aos filtros selecionados."
            actionLabel="Limpar busca"
            onAction={() => alert('Limpar')}
          />
          <EmptyState
            type="aguardando"
            title="Aguardando agentes"
            description="Nenhum agente em execução ativa no momento."
          />
          <EmptyState
            type="sem-acesso"
            title="Sem permissão"
            description="Esta operação exige credenciais de operador administrador."
          />
        </div>
      </section>

      {/* 5. Estado de Erro Humano (ErrorState) */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          5. Estado de Erro Humano (ErrorState)
        </h2>
        <div style={{ maxWidth: '480px' }}>
          <ErrorState
            title="Falha ao sincronizar eventos"
            message="O barramento SSE perdeu a conexão com o broker de mensageria da Sintetica."
            code="ERR_SSE_DROPPED_504"
            onRetry={() => alert('Tentando reconectar...')}
          />
        </div>
      </section>

      {/* 6. Indicadores de Estado Real-Time (LiveBadge e Pulso) */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          6. Indicadores de Estado em Tempo Real (LiveBadge)
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--pad-sm)', alignItems: 'center' }}>
          <LiveBadge status="connected" />
          <LiveBadge status="busy" />
          <LiveBadge status="reconnecting" />
          <LiveBadge status="error" />
          <LiveBadge status="offline" />
        </div>
      </section>

      {/* 7. Botões e Ações */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          7. Botões e Ações
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--pad-md)', alignItems: 'center' }}>
          <Button variant="primary">Ação Primária</Button>
          <Button variant="secondary">Ação Secundária</Button>
          <Button variant="outline">Contorno</Button>
          <Button variant="ghost">Discreto</Button>
          <Button variant="danger">Excluir Recurso</Button>
          <Button variant="primary" loading>Carregando</Button>
          <Button variant="primary" size="sm">Pequeno</Button>
          <Button variant="primary" size="lg">Grande</Button>
        </div>
      </section>

      {/* 8. Formulários */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          8. Campos de Entrada
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'var(--pad-lg)' }}>
          <Input label="Identificador do Agente" placeholder="Ex: claude-code-a" helperText="Identificador único em formato snake_case" />
          <Input label="Senha de Acesso" type="password" placeholder="••••••••••••" />
          <Input label="Endereço da API" error="URL inválida ou inacessível no momento" defaultValue="http://localhost:8080" />
        </div>
      </section>

      {/* 9. Modais e Avisos */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          9. Janelas de Diálogo e Notificações
        </h2>
        <div style={{ display: 'flex', gap: 'var(--pad-md)', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Abrir Diálogo Modal
          </Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            Abrir Painel Lateral
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: 'Comando despachado com sucesso',
                description: 'O agente iniciou a execução da tarefa solicitada.',
                variant: 'ok',
              })
            }
          >
            Disparar Notificação Toast
          </Button>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Confirmar Operação Crítica" description="Esta ação não pode ser desfeita.">
          <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)', marginBottom: 'var(--pad-lg)' }}>
            Deseja autorizar a subida de alterações em infraestrutura viva e migrações no banco de dados?
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--pad-xs)' }}>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button variant="danger" onClick={() => setDialogOpen(false)}>Confirmar Execução</Button>
          </div>
        </Dialog>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title="Parâmetros do Sistema" description="Configurações em tempo de execução">
          <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
            Inspeção detalhada de variáveis de ambiente e canais de comunicação seguros.
          </p>
        </Sheet>
      </section>

      {/* 10. Movimento e Canvas */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          10. Movimento com Orçamento e Portes do Site
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'var(--pad-lg)' }}>
          <Card style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader>
              <CardTitle>Órbita do Agente (Núcleo)</CardTitle>
            </CardHeader>
            <div style={{ flex: 1, position: 'relative' }}>
              <AgentOrbit />
            </div>
          </Card>

          <Card style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader>
              <CardTitle>Campo de Pontos Reativo</CardTitle>
            </CardHeader>
            <div style={{ flex: 1, position: 'relative' }}>
              <DotField />
            </div>
          </Card>

          <Card style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader>
              <CardTitle>Malha Geodésica (Lattice)</CardTitle>
            </CardHeader>
            <div style={{ flex: 1, position: 'relative' }}>
              <LatticeCanvas />
            </div>
          </Card>

          <Card style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader>
              <CardTitle>Síntese Orgânica</CardTitle>
            </CardHeader>
            <div style={{ flex: 1, position: 'relative' }}>
              <SynthesisCanvas />
            </div>
          </Card>
        </div>

        <div style={{ marginTop: 'var(--pad-lg)' }}>
          <Marquee
            rows={[
              { items: ['ORQUESTRAÇÃO AUTÔNOMA', 'BARRAMENTO DE EVENTOS', 'RODÍZIO INTELIGENTE', 'SEGURANÇA ARBITRADA'] },
            ]}
          />
        </div>

        <div style={{ marginTop: 'var(--pad-lg)', textAlign: 'center' }}>
          <h3 style={{ fontSize: 'var(--step-2)', fontWeight: 700 }}>
            <Counter text="1.450+ eventos processados" />
          </h3>
          <div style={{ marginTop: 'var(--pad-xs)' }}>
            <SplitText text="SINTETICA SOLUÇÕES INTELIGENTES" delay={100} />
          </div>
        </div>
      </section>

      {/* 11. Elementos Estruturais do Painel */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          11. Elementos Estruturais do Centro de Comando
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 'var(--pad-lg)' }}>
          <div style={{ height: '360px' }}>
            <LiveFeed events={mockEvents} />
          </div>

          <div>
            <ConfirmCard
              action={mockAction}
              onApprove={(id) => alert(`Ação ${id} aprovada`)}
              onReject={(id) => alert(`Ação ${id} rejeitada`)}
            />
          </div>

          <KanbanColumn title="Tarefas em Execução" count={2} badgeVariant="accent">
            <Card style={{ padding: 'var(--pad-sm)' }}>
              <h4 style={{ fontSize: 'var(--step--1)', fontWeight: 600 }}>T1: Sistema de Design</h4>
              <p style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)' }}>Entrega dos primitivos e tokens.</p>
            </Card>
            <Card style={{ padding: 'var(--pad-sm)' }}>
              <h4 style={{ fontSize: 'var(--step--1)', fontWeight: 600 }}>T2: Autenticação Segura</h4>
              <p style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)' }}>Sessão com cookie HttpOnly.</p>
            </Card>
          </KanbanColumn>
        </div>
      </section>
    </div>
  );
}

export function KitShowcase() {
  return (
    <ToastProvider>
      <KitContent />
    </ToastProvider>
  );
}
