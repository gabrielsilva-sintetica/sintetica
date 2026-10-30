'use client';

import React, { useState, useMemo } from 'react';
import {
  PageHeader,
  StatTile,
  StatusDot,
  Skeleton,
  ErrorState, rotuloDaTela } from '@painel/ui';
import {
  Cpu,
  ExternalLink,
  Layers,
  GitBranch,
  Clock,
  Sparkles,
  Bot,
  RefreshCw,
} from 'lucide-react';
import { useFrota } from '../agentes/frota/useFrota';
import {
  type AgenteDaFrota,
  haQuanto,
  linkDoRef,
  NOME_DO_STATUS,
} from '../agentes/frota/frota-api';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { ColabDashboard } from '../colab/ColabDashboard';
import estilos from './vms.module.css';

export function ehVM(a: AgenteDaFrota): boolean {
  if (a.onde === 'cloud_vm' || a.onde === 'colab_vm') return true;
  if (['colab', 'cursor_cloud', 'cloud_vm'].includes(a.tipo)) return true;
  if (a.provedor === 'cursor' || a.provedor === 'colab' || a.provedor === 'origin') return true;
  if (a.ref && (a.ref.includes('origin.cursor.com') || a.ref.includes('colab.google') || a.ref.includes('colab.research.google.com'))) return true;
  if (a.nome.toLowerCase().includes('vm-') || a.slug.toLowerCase().includes('vm-')) return true;
  return false;
}

export function categoriaDaVM(a: AgenteDaFrota): 'colab' | 'cursor' | 'origin' | 'outros' {
  if (a.provedor === 'origin' || a.tipo === 'origin' || (a.ref && a.ref.includes('origin.cursor.com'))) {
    return 'origin';
  }
  if (
    a.tipo === 'colab' ||
    a.onde === 'colab_vm' ||
    a.provedor === 'colab' ||
    (a.ref && (a.ref.includes('colab.google') || a.ref.includes('colab.research.google.com')))
  ) {
    return 'colab';
  }
  if (
    a.tipo === 'cursor_cloud' ||
    a.provedor === 'cursor' ||
    (a.tipo === 'cloud_vm' && (a.nome.toLowerCase().includes('cursor') || a.slug.toLowerCase().includes('cursor')))
  ) {
    return 'cursor';
  }
  return 'outros';
}

const NOME_DO_PROVEDOR: Record<string, string> = {
  colab: 'Google Colab',
  cursor: 'Cursor Cloud',
  origin: 'Origin do Cursor',
  outros: 'Nuvem Geral',
};

export function VmsDashboard() {
  const { frota, carregando, erro, recarregar } = useFrota();
  const [categoriaAtiva, setCategoriaAtiva] = useState<'todas' | 'colab' | 'cursor' | 'origin' | 'jobs'>('todas');

  const todasVms = useMemo(() => {
    if (!frota?.agentes) return [];
    return frota.agentes.filter(ehVM);
  }, [frota]);

  const contagens = useMemo(() => {
    let colab = 0;
    let cursor = 0;
    let origin = 0;
    let ocupadas = 0;
    let online = 0;

    for (const v of todasVms) {
      const cat = categoriaDaVM(v);
      if (cat === 'colab') colab++;
      else if (cat === 'cursor') cursor++;
      else if (cat === 'origin') origin++;

      if (v.status === 'busy' || v.execucao?.estado === 'running') ocupadas++;
      if (v.status === 'online' || v.status === 'busy') online++;
    }

    return { colab, cursor, origin, ocupadas, online, total: todasVms.length };
  }, [todasVms]);

  const vmsFiltradas = useMemo(() => {
    if (categoriaAtiva === 'todas') return todasVms;
    if (categoriaAtiva === 'jobs') return [];
    return todasVms.filter((v) => categoriaDaVM(v) === categoriaAtiva);
  }, [todasVms, categoriaAtiva]);

  return (
    <div className={estilos.tela}>
      <PageHeader
        eyebrow={rotuloDaTela('vms')}
        title="Máquinas Virtuais"
        description="Instâncias de computação e VMs operadas pela frota: Google Colab, Cursor Cloud e Origin do Cursor."
      />

      {/* Hero: Tiles de métricas rápidas */}
      <section className={estilos.heroi} aria-label="Métricas de VMs">
        <StatTile
          title="Total de VMs"
          value={contagens.total}
          subtitle={`${contagens.online} no ar`}
        />
        <StatTile
          title="Em Execução"
          value={contagens.ocupadas}
          subtitle={contagens.ocupadas > 0 ? 'Processamento ativo' : 'Prontas para carga'}
        />
        <StatTile
          title="Google Colab"
          value={contagens.colab}
          subtitle="GPUs & Compute Units"
        />
        <StatTile
          title="Cursor & Origin"
          value={contagens.cursor + contagens.origin}
          subtitle={`${contagens.cursor} Cloud · ${contagens.origin} Origin`}
        />
      </section>

      {/* Controles de filtro com s-segmento */}
      <div className={estilos.barraControles}>
        <div className={estilos.segmentoContainer}>
          <div className="s-segmento" role="tablist" aria-label="Filtro de provedor de VM">
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'todas'}
              aria-pressed={categoriaAtiva === 'todas'}
              onClick={() => setCategoriaAtiva('todas')}
            >
              Todas ({contagens.total})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'colab'}
              aria-pressed={categoriaAtiva === 'colab'}
              onClick={() => setCategoriaAtiva('colab')}
            >
              Google Colab ({contagens.colab})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'cursor'}
              aria-pressed={categoriaAtiva === 'cursor'}
              onClick={() => setCategoriaAtiva('cursor')}
            >
              Cursor Cloud ({contagens.cursor})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'origin'}
              aria-pressed={categoriaAtiva === 'origin'}
              onClick={() => setCategoriaAtiva('origin')}
            >
              Origin ({contagens.origin})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'jobs'}
              aria-pressed={categoriaAtiva === 'jobs'}
              onClick={() => setCategoriaAtiva('jobs')}
            >
              Sessões Colab & CUs
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={recarregar}
          className={estilos.botaoFalar}
          aria-label="Atualizar lista de VMs"
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Conteúdo principal */}
      {categoriaAtiva === 'jobs' ? (
        <ColabDashboard />
      ) : carregando ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : erro ? (
        <ErrorState
          title="Erro ao carregar a frota de VMs"
          message={erro}
          onRetry={recarregar}
        />
      ) : todasVms.length === 0 ? (
        <VazioDesenhado
          arte="empty-vms"
          titulo="Nenhuma máquina virtual ativa"
          texto="As instâncias do Google Colab, Cursor Cloud e Origin aparecerão aqui quando forem iniciadas pela frota."
        />
      ) : vmsFiltradas.length === 0 ? (
        <VazioDesenhado
          arte="empty-vms"
          titulo="Nenhuma máquina nesta categoria"
          texto="Não há instâncias registradas para este filtro no momento."
        />
      ) : (
        <div className={estilos.gradeVms} role="region" aria-label="Lista de VMs">
          {vmsFiltradas.map((vm) => {
            const cat = categoriaDaVM(vm);
            const link = linkDoRef(vm.ref);
            const statusLabel = NOME_DO_STATUS[vm.status] ?? vm.status;
            const statusVariant =
              vm.status === 'busy'
                ? 'accent'
                : vm.status === 'online'
                  ? 'ok'
                  : vm.status === 'error'
                    ? 'danger'
                    : 'idle';

            return (
              <div key={vm.slug} className={estilos.cartaoVm}>
                <div>
                  <div className={estilos.topoVm}>
                    <div className={estilos.identidadeVm}>
                      <div className={estilos.iconeProvedor} aria-hidden="true">
                        <LogoDoAgente
                          tipo={cat === 'colab' ? 'colab' : cat === 'cursor' ? 'cursor_cloud' : vm.tipo}
                          provedor={vm.provedor}
                          tamanho={20}
                        />
                      </div>
                      <div className={estilos.titulosVm}>
                        <h3 className={estilos.nomeVm} title={vm.nome}>
                          {vm.nome}
                        </h3>
                        <span className={estilos.subtituloVm}>
                          {NOME_DO_PROVEDOR[cat] ?? 'VM'}
                        </span>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                      <StatusDot
                        status={statusVariant}
                        pulse={vm.status === 'busy' || vm.execucao?.estado === 'running'}
                      />
                      <span className="text-zinc-400">{statusLabel}</span>
                    </div>
                  </div>

                  <div className={estilos.corpoVm} style={{ marginTop: '14px' }}>
                    {vm.execucao?.resumo && (
                      <div className={estilos.blocoExecucao}>
                        <div className="flex items-center gap-1.5 text-purple-300 font-semibold mb-1">
                          <Cpu size={12} aria-hidden="true" />
                          <span>Execução atual:</span>
                        </div>
                        <p className={estilos.resumoExecucao}>
                          {vm.execucao.resumo}
                        </p>
                        {vm.execucao.branch && (
                          <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-400">
                            <GitBranch size={10} aria-hidden="true" />
                            <span>{vm.execucao.branch}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className={estilos.metaLinha}>
                      {vm.projeto && (
                        <span className={estilos.tagProjeto}>
                          <Layers size={10} aria-hidden="true" />
                          {vm.projeto.nome}
                        </span>
                      )}

                      {vm.pai && (
                        <span className={estilos.metaItem}>
                          <Bot size={11} className="text-zinc-400" aria-hidden="true" />
                          <span>operada por <strong>{vm.pai.nome}</strong></span>
                        </span>
                      )}

                      <span className={estilos.metaItem}>
                        <Clock size={11} className="text-zinc-500" aria-hidden="true" />
                        <span>{haQuanto(vm.vistoEm)}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className={estilos.rodapeVm}>
                  <div>
                    {link ? (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={estilos.linkRef}
                      >
                        <span>Abrir Máquina</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    ) : vm.ref ? (
                      <span className={estilos.refTexto} title={vm.ref}>
                        {vm.ref}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-600">
                        sem ref externa
                      </span>
                    )}
                  </div>

                  {frota && (
                    <button
                      type="button"
                      className={estilos.botaoFalar}
                      onClick={() => abrirConversaCom(vm, frota)}
                      aria-label={`Falar com Vega sobre ${vm.nome}`}
                    >
                      <Sparkles size={11} aria-hidden="true" />
                      <span>Falar com Vega</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
