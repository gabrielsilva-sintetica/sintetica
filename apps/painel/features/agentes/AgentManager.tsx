'use client';

import React, { useState } from 'react';
import { useAgents } from './useAgents';
import { AgentCard } from './AgentCard';
import { AccountRotationWidget } from './AccountRotationWidget';
import { AgentDetailModal } from './AgentDetailModal';
import { AgentOrbit, Button, Card, Counter, Skeleton } from '@painel/ui';
import { VegaMarca } from '@painel/vega';
import { RefreshCw } from 'lucide-react';
import { Icone, arquivoDoAgente } from '../../components/vega/IconeDoAgente';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import estilos from './agentes.module.css';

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
      {/* Topo: a órbita do A2A (Vega no centro, agentes reais em volta), os números e o rodízio de contas */}
      {!loading && !error ? (
        <div className={estilos.topo}>
          <Card glass className={estilos.orbita}>
            <span className={estilos.rotulo}>Órbita do A2A</span>
            <AgentOrbit
              core={<VegaMarca modo="monograma" tamanho={72} decorativo />}
              roles={agents.slice(0, 8).map((a) => ({
                id: a.id,
                roleName: a.display_name.replace(/\s*\(.*\)$/, ''),
                icon: <Icone arquivo={arquivoDoAgente(a.kind)} tamanho={12} />,
              }))}
            />
            <div className={estilos.numeros}>
              <div>
                <span className={estilos.numero}><Counter text={String(agents.filter((a) => a.status === 'busy').length)} /></span>
                <span className={estilos.legenda}>executando</span>
              </div>
              <div>
                <span className={estilos.numero}><Counter text={String(agents.filter((a) => a.status !== 'offline').length)} /></span>
                <span className={estilos.legenda}>conectados</span>
              </div>
              <div>
                <span className={estilos.numero}><Counter text={String(agents.filter((a) => a.status === 'offline').length)} /></span>
                <span className={estilos.legenda}>fora do ar</span>
              </div>
            </div>
          </Card>
          <AccountRotationWidget accounts={accounts} />
        </div>
      ) : null}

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
          <VazioDesenhado
            arte="state-error"
            titulo="Erro ao obter agentes"
            texto={error}
            acao={
              <Button variant="outline" size="sm" onClick={reload}>
                Tentar de novo
              </Button>
            }
          />
        ) : agents.length === 0 ? (
          <VazioDesenhado
            arte="empty-agents"
            titulo="Nenhum agente registrado"
            texto="Nenhum agente reportou presença nas últimas horas."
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
