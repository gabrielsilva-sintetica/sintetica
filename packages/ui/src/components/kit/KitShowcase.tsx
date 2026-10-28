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
    { id: '1', agente: 'Claude Code A', papel: 'Desenvolvedor Worker', estado: 'Ativo' },
    { id: '2', agente: 'Grok Bot', papel: 'Automação Contínua', estado: 'Aguardando' },
    { id: '3', agente: 'Antigravity', papel: 'Interface e Front-End', estado: 'Ativo' },
  ];

  return (
    <div style={{ padding: 'var(--pad-xl)', maxWidth: '1200px', margin: '0 auto', color: '#fff' }}>
      <header style={{ marginBottom: 'var(--pad-xl)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--pad-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)', marginBottom: '8px' }}>
          <Badge variant="accent">Vitrine de Componentes</Badge>
          <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>@painel/ui • Sintetica A2A</span>
        </div>
        <h1 style={{ fontSize: 'var(--step-3)', fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
          Sistema de Design Sintetica
        </h1>
        <p style={{ color: 'var(--text-soft)', marginTop: '8px', maxWidth: '640px' }}>
          Componentes primitivos, elementos visuais de marca e casca estrutural do painel operacional multi-agêntico.
        </p>
      </header>

      {/* 1. Primitivos */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          1. Botões e Ações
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

      {/* 2. Formulários */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          2. Campos de Entrada
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--pad-lg)' }}>
          <Input label="Identificador do Agente" placeholder="Ex: claude-code-a" helperText="Identificador único em formato snake_case" />
          <Input label="Senha de Acesso" type="password" placeholder="••••••••••••" />
          <Input label="Endereço da API" error="URL inválida ou inacessível no momento" defaultValue="http://localhost:8080" />
        </div>
      </section>

      {/* 3. Badges e Indicadores de Estado */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          3. Emblemas e Pulso de Status
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--pad-md)', alignItems: 'center' }}>
          <Badge variant="ok" dot>Operacional</Badge>
          <Badge variant="accent" dot>Em Execução</Badge>
          <Badge variant="warm" dot>Atenção</Badge>
          <Badge variant="danger" dot>Falha Crítica</Badge>
          <Badge variant="neutral">Neutro</Badge>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'var(--pad-lg)' }}>
            <Pulse status="ok" />
            <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>Agente Vivo</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Pulse status="danger" />
            <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>Conexão Interrompida</span>
          </div>
        </div>
      </section>

      {/* 4. Cartões e Contêineres */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          4. Cartões de Superfície
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--pad-lg)' }}>
          <Card>
            <CardHeader>
              <CardTitle>Cartão Padrão</CardTitle>
              <CardDescription>Superfície opaca com bordas em contraste sutil.</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
                Estrutura otimizada para legibilidade e organização das informações operacionais.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="secondary" size="sm">Ver Detalhes</Button>
            </CardFooter>
          </Card>

          <Card glass glow>
            <CardHeader>
              <CardTitle>Superfície Translúcida com Brilho</CardTitle>
              <CardDescription>Vidro fosco com aura em roxo da marca Sintetica.</CardDescription>
            </CardHeader>
            <CardContent>
              <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
                Utilizado para destacar elementos ativos, como o centro de comando e o agente em foco.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="primary" size="sm">Ação Rápida</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* 5. Guias e Navegação Local */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          5. Guias e Alternadores
        </h2>
        <Tabs defaultValue="agentes">
          <TabsList>
            <TabTrigger value="agentes">Agentes Ativos</TabTrigger>
            <TabTrigger value="tarefas">Tarefas em Fila</TabTrigger>
            <TabTrigger value="auditoria">Registro de Auditoria</TabTrigger>
          </TabsList>
          <TabContent value="agentes">
            <Card>
              <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
                Lista de agentes conectados ao barramento em tempo real.
              </p>
            </Card>
          </TabContent>
          <TabContent value="tarefas">
            <Card>
              <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
                Nenhuma tarefa pendente na fila principal.
              </p>
            </Card>
          </TabContent>
          <TabContent value="auditoria">
            <Card>
              <p style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>
                Histórico imutável de ações e confirmações.
              </p>
            </Card>
          </TabContent>
        </Tabs>
      </section>

      {/* 6. Modais e Avisos */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          6. Janelas de Diálogo e Notificações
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
          <Tooltip content="Informação contextual de ajuda para o operador">
            <Button variant="ghost">Passar o Mouse (Dica)</Button>
          </Tooltip>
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

      {/* 7. Tabela de Dados e Estados Especiais */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          7. Tabela de Dados e Estados de Carregamento
        </h2>
        <DataTable
          columns={[
            { key: 'id', header: 'ID', width: '60px' },
            { key: 'agente', header: 'Agente' },
            { key: 'papel', header: 'Função Principal' },
            {
              key: 'estado',
              header: 'Status',
              render: (row) => (
                <Badge variant={row.estado === 'Ativo' ? 'ok' : 'neutral'} dot>
                  {row.estado}
                </Badge>
              ),
            },
          ]}
          data={sampleTableData}
          keyExtractor={(r) => r.id}
        />
        <div style={{ marginTop: 'var(--pad-lg)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Skeleton height={24} width="40%" />
          <Skeleton height={18} width="80%" />
          <Skeleton height={18} width="60%" />
        </div>
      </section>

      {/* 8. Componentes Visuais e Canvas da Marca */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          8. Canvas Generativos e Marca Sintetica
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--pad-lg)' }}>
          <Card style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <CardHeader>
              <CardTitle>Emblema Geométrico</CardTitle>
            </CardHeader>
            <div style={{ flex: 1, position: 'relative' }}>
              <Emblem />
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

      {/* 9. Elementos Estruturais do Painel */}
      <section style={{ marginBottom: 'var(--pad-xxl)' }}>
        <h2 style={{ fontSize: 'var(--step-1)', fontWeight: 600, marginBottom: 'var(--pad-lg)', color: 'var(--accent-hi)' }}>
          9. Elementos Estruturais do Centro de Comando
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 'var(--pad-lg)' }}>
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
              <h5 style={{ fontSize: 'var(--step--1)', fontWeight: 600 }}>T1: Sistema de Design</h5>
              <p style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)' }}>Entrega dos primitivos e tokens.</p>
            </Card>
            <Card style={{ padding: 'var(--pad-sm)' }}>
              <h5 style={{ fontSize: 'var(--step--1)', fontWeight: 600 }}>T2: Autenticação Segura</h5>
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
