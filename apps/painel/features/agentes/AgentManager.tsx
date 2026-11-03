'use client';

import React, { useState } from 'react';
import { useAgents } from './useAgents';
import { AgentCard } from './AgentCard';
import { AccountRotationWidget } from './AccountRotationWidget';
import { AgentDetailModal } from './AgentDetailModal';
import { AgentOrbit, Button, Card, Counter, Skeleton } from '@painel/ui';
import { VegaMarca } from '@painel/vega';
import { RefreshCw } from 'lucide-react';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import estilos from './agentes.module.css';
import { useFrota } from './frota/useFrota';
import { paraSelo } from './frota/CartaoDoCorpo';
import type { Agent } from './types';
import { useBaseDasLigacoes } from '../spider/aranhas/useBaseDasLigacoes';
import { seloVivoDoAgente } from '../spider/aranhas/reorganizado';
import { frotaDosAgentes } from './frota/frota-api';
import { useEmDemonstracao } from '../../lib/use-demo';
import { FrotaPorCamada, FrotaPorProjeto } from './frota/FrotaPorProjeto';
import { BotaoDoManual } from '../../components/frota/ManualDeBordo';
import frotaEstilos from './frota/frota.module.css';

// A galáxia virou a página inicial (/); aqui ficam as duas vistas de trabalho.
type Vista = 'projetos' | 'camadas' | 'cartoes';
const VISTAS: { valor: Vista; rotulo: string }[] = [
  { valor: 'projetos', rotulo: 'Por projeto' },
  { valor: 'camadas', rotulo: 'Por camada' },
  { valor: 'cartoes', rotulo: 'Cartões' },
];
const CHAVE_DA_VISTA = 'sintetica:agentes:vista';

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
  const demo = useEmDemonstracao();
  const frota = useFrota(!demo);
  // a rota da frota manda; na demonstração, ou se ela não responder, a frota sai da lista de agentes de sempre
  const dadosDaFrota = frota.frota ?? (agents.length > 0 ? frotaDosAgentes(agents) : null);
  const recarregarTudo = () => {
    reload();
    frota.recarregar();
  };
  const [vista, setVista] = useState<Vista>('projetos');
  React.useEffect(() => {
    try {
      const guardada = localStorage.getItem(CHAVE_DA_VISTA);
      const v = guardada as Vista | null;
      if (v && VISTAS.some((x) => x.valor === v)) setVista(v);
    } catch {
      // sem armazenamento: fica em "Por projeto"
    }
  }, []);
  const trocarVista = (v: Vista) => {
    setVista(v);
    try {
      localStorage.setItem(CHAVE_DA_VISTA, v);
    } catch {
      // segue sem lembrar
    }
  };

  // o que foi reorganizado (gerenciados, Atlas, contas do Grok) ganha estado vivo no cartão
  const base = useBaseDasLigacoes({ teia: null, logs: null });
  const seloDe = (agent: Agent) => {
    const fr = dadosDaFrota?.agentes.find((x) => x.slug === agent.slug);
    return seloVivoDoAgente(fr ? paraSelo(fr) : { slug: agent.slug, nome: agent.display_name, tipo: agent.kind, status: agent.status, onde: agent.host, conta: null }, base);
  };

  const handleSelectAgent = (id: string) => {
    setSelectedAgentId(id);
    setModalOpen(true);
  };

  // link de fora (aranha, cartão da galáxia, mapa): `/agentes?agente=<slug>` abre o detalhe daquele agente, uma vez
  const abriuPeloLink = React.useRef(false);
  React.useEffect(() => {
    if (abriuPeloLink.current || agents.length === 0) return;
    const slug = new URLSearchParams(window.location.search).get('agente');
    if (!slug) return;
    abriuPeloLink.current = true;
    const alvo = agents.find((a) => a.slug === slug);
    if (alvo) {
      setSelectedAgentId(alvo.id);
      setModalOpen(true);
    }
  }, [agents, setSelectedAgentId]);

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
                icon: <LogoDoAgente tipo={a.kind} tamanho={12} />,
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

      {/* Frota do Grok (D1): por projeto, constelação ou os cartões de sempre. Clicar num agente abre o Vega focado nele. */}
      <div className={frotaEstilos.abas}>
        <div className="s-segmento" role="group" aria-label="Como ver os agentes">
          {VISTAS.map((v) => (
            <button key={v.valor} type="button" aria-pressed={vista === v.valor} onClick={() => trocarVista(v.valor)}>
              {v.rotulo}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <BotaoDoManual />
          <Button variant="outline" size="sm" onClick={recarregarTudo} disabled={loading} aria-label="Atualizar agentes">
            <RefreshCw size={14} style={{ marginRight: '6px' }} />
            Atualizar
          </Button>
        </div>
      </div>

      {vista !== 'cartoes' ? (
        dadosDaFrota && dadosDaFrota.agentes.length > 0 ? (
          vista === 'camadas' ? <FrotaPorCamada frota={dadosDaFrota} /> : <FrotaPorProjeto frota={dadosDaFrota} />
        ) : loading || (frota.carregando && !demo && !frota.erro) ? (
          <Skeleton style={{ height: '420px', borderRadius: 'var(--radius-lg)' }} />
        ) : error ? (
          <VazioDesenhado
            arte="state-error"
            titulo="Erro ao obter agentes"
            texto={error}
            acao={
              <Button variant="outline" size="sm" onClick={recarregarTudo}>
                Tentar de novo
              </Button>
            }
          />
        ) : (
          <VazioDesenhado arte="empty-agents" titulo="Nenhum agente registrado" texto="Quando os Grok Bots se registrarem, eles aparecem aqui por projeto." />
        )
      ) : null}

      {/* Cartões dos agentes (visão de sempre) */}
      {vista === 'cartoes' ? (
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
                <AgentCard key={agent.id} agent={agent} selo={seloDe(agent)} onClick={() => handleSelectAgent(agent.id)} />
              ))}
            </div>
          )}
        </div>
      ) : null}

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
