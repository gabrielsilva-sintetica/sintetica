'use client';

import React, { useState, useMemo } from 'react';
import {
  PageHeader,
  StatTile,
  StatusDot,
  Skeleton,
  ErrorState, rotuloDaTela } from '@painel/ui';
import {
  AppWindow,
  ExternalLink,
  Layers,
  Clock,
  Sparkles,
  Bot,
  RefreshCw,
  User,
  MessageSquare,
} from 'lucide-react';
import { useFrota } from '../agentes/frota/useFrota';
import {
  type AgenteDaFrota,
  haQuanto,
  linkDoRef,
  NOME_DO_STATUS,
  NOME_DO_TIPO,
} from '../agentes/frota/frota-api';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import estilos from './workers.module.css';

export function ehWorker(a: AgenteDaFrota): boolean {
  if (a.onde === 'browser') return true;
  if (['gpt', 'gemini_web', 'claude_web', 'grok_web', 'chatgpt_web'].includes(a.tipo)) return true;
  if (a.nome.toLowerCase().includes('worker') || a.slug.toLowerCase().includes('worker')) return true;
  return false;
}

export function categoriaDoWorker(a: AgenteDaFrota): 'grok' | 'claude' | 'outros' {
  if (a.tipo === 'claude_web' || a.provedor === 'anthropic' || a.nome.toLowerCase().includes('claude')) {
    return 'claude';
  }
  if (a.tipo === 'grok_web' || a.secao === 'grok' || a.provedor === 'xai' || a.pai?.papel === 'machine') {
    return 'grok';
  }
  return 'outros';
}

const NOME_DO_GRUPO: Record<string, string> = {
  grok: 'Grok Browser',
  claude: 'Claude Embedded',
  outros: 'Agentes Web',
};

export function WorkersDashboard() {
  const { frota, carregando, erro, recarregar } = useFrota();
  const [categoriaAtiva, setCategoriaAtiva] = useState<'todos' | 'grok' | 'claude' | 'outros'>('todos');

  const todosWorkers = useMemo(() => {
    if (!frota?.agentes) return [];
    return frota.agentes.filter(ehWorker);
  }, [frota]);

  const contagens = useMemo(() => {
    let grok = 0;
    let claude = 0;
    let outros = 0;
    let ocupados = 0;
    let online = 0;
    const contas = new Set<string>();

    for (const w of todosWorkers) {
      const cat = categoriaDoWorker(w);
      if (cat === 'grok') grok++;
      else if (cat === 'claude') claude++;
      else outros++;

      if (w.status === 'busy' || w.execucao?.estado === 'running') ocupados++;
      if (w.status === 'online' || w.status === 'busy') online++;
      if (w.conta) contas.add(w.conta);
    }

    return {
      grok,
      claude,
      outros,
      ocupados,
      online,
      contasTotal: contas.size,
      total: todosWorkers.length,
    };
  }, [todosWorkers]);

  const workersFiltrados = useMemo(() => {
    if (categoriaAtiva === 'todos') return todosWorkers;
    return todosWorkers.filter((w) => categoriaDoWorker(w) === categoriaAtiva);
  }, [todosWorkers, categoriaAtiva]);

  return (
    <div className={estilos.tela}>
      <PageHeader
        eyebrow={rotuloDaTela('workers')}
        title="Workers & Sessões Web"
        description="Sessões de navegador e automações web operadas pelo Grok, Claude e agentes conectados."
      />

      {/* Hero: Tiles de métricas rápidas */}
      <section className={estilos.heroi} aria-label="Métricas de Workers">
        <StatTile
          title="Total de Workers"
          value={contagens.total}
          subtitle={`${contagens.online} no ar`}
        />
        <StatTile
          title="Em Execução"
          value={contagens.ocupados}
          subtitle={contagens.ocupados > 0 ? 'Sessões ativas' : 'Sessões prontas'}
        />
        <StatTile
          title="Contas Ativas"
          value={contagens.contasTotal}
          subtitle="Identidades de IA"
        />
        <StatTile
          title="Grok & Claude"
          value={contagens.grok + contagens.claude}
          subtitle={`${contagens.grok} Grok · ${contagens.claude} Claude`}
        />
      </section>

      {/* Controles de filtro com s-segmento */}
      <div className={estilos.barraControles}>
        <div className={estilos.segmentoContainer}>
          <div className="s-segmento" role="tablist" aria-label="Filtro de navegador de Worker">
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'todos'}
              aria-pressed={categoriaAtiva === 'todos'}
              onClick={() => setCategoriaAtiva('todos')}
            >
              Todos ({contagens.total})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'grok'}
              aria-pressed={categoriaAtiva === 'grok'}
              onClick={() => setCategoriaAtiva('grok')}
            >
              Grok Browser ({contagens.grok})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'claude'}
              aria-pressed={categoriaAtiva === 'claude'}
              onClick={() => setCategoriaAtiva('claude')}
            >
              Claude Embedded ({contagens.claude})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoriaAtiva === 'outros'}
              aria-pressed={categoriaAtiva === 'outros'}
              onClick={() => setCategoriaAtiva('outros')}
            >
              Outros Navegadores ({contagens.outros})
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={recarregar}
          className={estilos.botaoFalar}
          aria-label="Atualizar lista de workers"
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Conteúdo principal */}
      {carregando ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : erro ? (
        <ErrorState
          title="Erro ao carregar a frota de workers"
          message={erro}
          onRetry={recarregar}
        />
      ) : todosWorkers.length === 0 ? (
        <VazioDesenhado
          arte="empty-workers"
          titulo="Nenhum worker de navegador ativo"
          texto="As sessões de navegador do Grok, Claude e agentes web aparecerão aqui quando forem acionadas."
        />
      ) : workersFiltrados.length === 0 ? (
        <VazioDesenhado
          arte="empty-workers"
          titulo="Nenhum worker nesta categoria"
          texto="Não há sessões de navegador registradas para este filtro no momento."
        />
      ) : (
        <div className={estilos.gradeWorkers} role="region" aria-label="Lista de workers">
          {workersFiltrados.map((worker) => {
            const cat = categoriaDoWorker(worker);
            const link = linkDoRef(worker.ref);
            const statusLabel = NOME_DO_STATUS[worker.status] ?? worker.status;
            const statusVariant =
              worker.status === 'busy'
                ? 'accent'
                : worker.status === 'online'
                  ? 'ok'
                  : worker.status === 'error'
                    ? 'danger'
                    : 'idle';

            return (
              <div key={worker.slug} className={estilos.cartaoWorker}>
                <div>
                  <div className={estilos.topoWorker}>
                    <div className={estilos.identidadeWorker}>
                      <div className={estilos.iconeNavegador} aria-hidden="true">
                        <LogoDoAgente
                          tipo={worker.tipo}
                          provedor={worker.provedor}
                          tamanho={22}
                        />
                      </div>
                      <div className={estilos.titulosWorker}>
                        <h3 className={estilos.nomeWorker} title={worker.nome}>
                          {worker.nome}
                        </h3>
                        {worker.conta ? (
                          <span className={estilos.tagConta}>
                            <User size={10} aria-hidden="true" />
                            <span>{worker.conta}</span>
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] text-zinc-400">
                            {NOME_DO_GRUPO[cat] ?? NOME_DO_TIPO[worker.tipo] ?? 'Navegador'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                      <StatusDot
                        status={statusVariant}
                        pulse={worker.status === 'busy' || worker.execucao?.estado === 'running'}
                      />
                      <span className="text-zinc-400">{statusLabel}</span>
                    </div>
                  </div>

                  <div className={estilos.corpoWorker} style={{ marginTop: '14px' }}>
                    {worker.ultimaMensagem && (
                      <div className={estilos.balaoMensagem}>
                        <div className={estilos.balaoCabecalho}>
                          <span className="flex items-center gap-1">
                            <MessageSquare size={10} aria-hidden="true" />
                            <span>{worker.ultimaMensagem.volta ? 'Do agente' : 'Do painel'}</span>
                          </span>
                          <span>{haQuanto(worker.ultimaMensagem.em)}</span>
                        </div>
                        <p className={estilos.balaoTexto}>
                          {worker.ultimaMensagem.texto}
                        </p>
                      </div>
                    )}

                    {worker.execucao?.resumo && (
                      <div className={estilos.blocoExecucao}>
                        <span className="text-sky-300 font-semibold block mb-0.5">Ação em curso:</span>
                        <p className={estilos.resumoExecucao}>{worker.execucao.resumo}</p>
                      </div>
                    )}

                    <div className={estilos.metaLinha}>
                      {worker.projeto && (
                        <span className={estilos.tagProjeto}>
                          <Layers size={10} aria-hidden="true" />
                          {worker.projeto.nome}
                        </span>
                      )}

                      {worker.pai && (
                        <span className={estilos.metaItem}>
                          <Bot size={11} className="text-zinc-400" aria-hidden="true" />
                          <span>operado por <strong>{worker.pai.nome}</strong></span>
                        </span>
                      )}

                      <span className={estilos.metaItem}>
                        <Clock size={11} className="text-zinc-500" aria-hidden="true" />
                        <span>{haQuanto(worker.vistoEm)}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className={estilos.rodapeWorker}>
                  <div>
                    {link ? (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={estilos.linkRef}
                      >
                        <span>Abrir Aba</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    ) : worker.ref ? (
                      <span className={estilos.refTexto} title={worker.ref}>
                        {worker.ref}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-600">
                        sessão interna
                      </span>
                    )}
                  </div>

                  {frota && (
                    <button
                      type="button"
                      className={estilos.botaoFalar}
                      onClick={() => abrirConversaCom(worker, frota)}
                      aria-label={`Falar com Vega sobre ${worker.nome}`}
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
