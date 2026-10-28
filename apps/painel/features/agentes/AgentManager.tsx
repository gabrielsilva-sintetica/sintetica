'use client';

import React, { useState } from 'react';
import { useAgents } from './useAgents';
import { AgentCard } from './AgentCard';
import { AccountRotationWidget } from './AccountRotationWidget';
import { AgentDetailModal } from './AgentDetailModal';
import { Button, Skeleton, EmptyState } from '@painel/ui';
import { RefreshCw, Users, ShieldAlert } from 'lucide-react';

export const AgentManager: React.FC = () => {
  const {
    agents,
    accounts,
    loading,
    error,
    selectedAgentId,
    setSelectedAgentId,
    selectedAgent,
    reload,
  } = useAgents();

  const [modalOpen, setModalOpen] = useState(false);

  const handleSelectAgent = (id: string) => {
    setSelectedAgentId(id);
    setModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-lg)' }}>
      {/* Widget de Rodízio de Contas */}
      {!loading && !error ? <AccountRotationWidget accounts={accounts} /> : null}

      {/* Seção dos Agentes Vivos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: 'var(--step-0)', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              Agentes Conectados ({agents.length})
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--text-soft)' }}>
              Monitoramento de batimento cardíaco, pulso de execução e veredito do auditor.
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={reload}
            disabled={loading}
            aria-label="Atualizar agentes"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} style={{ marginRight: '6px' }} />
            Atualizar
          </Button>
        </div>

        {loading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 'var(--pad-md)',
            }}
          >
            <Skeleton style={{ height: '260px', borderRadius: 'var(--radius-lg)' }} />
            <Skeleton style={{ height: '260px', borderRadius: 'var(--radius-lg)' }} />
            <Skeleton style={{ height: '260px', borderRadius: 'var(--radius-lg)' }} />
          </div>
        ) : error ? (
          <EmptyState
            title="Erro ao obter agentes"
            description={error}
            actionLabel="Tentar de novo"
            onAction={reload}
          />
        ) : agents.length === 0 ? (
          <EmptyState
            title="Nenhum agente registrado"
            description="Nenhum agente reportou presença nas últimas horas."
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 'var(--pad-md)',
            }}
          >
            {agents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onClick={() => handleSelectAgent(agent.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal de Detalhes do Agente */}
      <AgentDetailModal
        agent={selectedAgent}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedAgentId(null);
        }}
      />
    </div>
  );
};
