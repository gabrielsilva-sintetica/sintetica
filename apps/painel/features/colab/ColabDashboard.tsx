'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardFooter,
  Badge,
  Button,
  StatusDot,
  Dialog,
  Skeleton,
  EmptyState,
  ErrorState,
  FilterBar,
  PageHeader,
  StatTile, rotuloDaTela } from '@painel/ui';
import type { ActiveFilter } from '@painel/ui';
import { ColabJob } from './types';
import { useColabJobs } from './useColabJobs';
import { useAgora } from '../../lib/use-agora';
import { Cpu, HardDrive, FileText, ExternalLink, Clock, Search } from 'lucide-react';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import estilos from './colab.module.css';

const NOME_DO_ESTADO: Record<string, string> = {
  todos: 'Todos',
  running: 'Em execução',
  succeeded: 'Concluídos',
  failed: 'Falhas',
};

export function ColabDashboard() {
  const { jobs, summary, loading, error, reload, selectedJob, selectJob, detalheCarregando, detalheErro } = useColabJobs();
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState<string>('todos');
  // Duração de job em andamento: relógio só no navegador, a cada segundo enquanto houver job aberto.
  const agora = useAgora(1000, jobs.some((j) => j.started_at && !j.ended_at));

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchState = selectedState === 'todos' || job.state === selectedState;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        job.session_name.toLowerCase().includes(q) ||
        (job.project_name ?? '').toLowerCase().includes(q) ||
        (job.task_title && job.task_title.toLowerCase().includes(q)) ||
        (job.requested_by_agent ?? '').toLowerCase().includes(q);
      return matchState && matchSearch;
    });
  }, [jobs, search, selectedState]);

  const getStateBadge = (state: ColabJob['state']) => {
    switch (state) {
      case 'running':
        return (
          <Badge variant="accent" className="inline-flex items-center gap-1.5 font-mono">
            <StatusDot status="accent" pulse={true} />
            Em execução
          </Badge>
        );
      case 'succeeded':
        return (
          <Badge variant="ok" className="inline-flex items-center gap-1.5 font-mono">
            <StatusDot status="ok" pulse={false} />
            Concluído
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="danger" className="inline-flex items-center gap-1.5 font-mono">
            <StatusDot status="danger" pulse={false} />
            Falhou
          </Badge>
        );
      case 'queued':
        return (
          <Badge variant="warm" className="inline-flex items-center gap-1.5 font-mono">
            <StatusDot status="accent" pulse={false} />
            Na fila
          </Badge>
        );
      case 'canceled':
      default:
        return (
          <Badge variant="neutral" className="inline-flex items-center gap-1.5 font-mono">
            <StatusDot status="idle" pulse={false} />
            Cancelado
          </Badge>
        );
    }
  };

  const getRuntimeBadge = (runtime: string) => {
    if (runtime.includes('a100')) {
      return <span className={`${estilos.runtime} ${estilos.runtimeA100}`}>GPU A100</span>;
    }
    if (runtime.includes('t4')) {
      return <span className={`${estilos.runtime} ${estilos.runtimeT4}`}>GPU T4</span>;
    }
    return <span className={estilos.runtime}>CPU</span>;
  };

  const formatDuration = (start?: string, end?: string) => {
    if (!start) return '—';
    if (!end && agora === null) return '—';
    const startDate = new Date(start).getTime();
    const endDate = end ? new Date(end).getTime() : (agora as number);
    const diffSec = Math.max(0, Math.floor((endDate - startDate) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      return `${hours}h ${mins % 60}m`;
    }
    return `${mins}m ${secs}s`;
  };

  const formatBytes = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const filtrosAtivos: ActiveFilter[] = [
    ...(selectedState !== 'todos' ? [{ key: 'estado', label: 'Estado', value: selectedState, displayValue: NOME_DO_ESTADO[selectedState] }] : []),
    ...(search.trim() ? [{ key: 'busca', label: 'Busca', value: search.trim() }] : []),
  ];
  const teto = summary?.cu_budget_monthly ?? null;
  const parcelaDoTeto = summary && teto && teto > 0 ? Math.min(100, (summary.total_cu_used / teto) * 100) : null;
  const finalizados = summary ? summary.succeeded_jobs_count + summary.failed_jobs_count : 0;

  return (
    <div className={estilos.tela}>
      <PageHeader
        eyebrow={rotuloDaTela('colab')}
        title="Google Colab"
        description="Instâncias remotas, consumo de Compute Units, logs e artefatos gerados no Google Drive."
      />

      {loading ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : error || !summary ? (
        <ErrorState title="Erro ao carregar os jobs do Colab" message={error ?? 'Resposta vazia da API.'} onRetry={reload} />
      ) : jobs.length === 0 ? (
        <EmptyState
          type="primeiro-uso"
          title="Nenhum job do Colab ainda"
          description="A API respondeu e não há sessões do Colab registradas."
        />
      ) : (
      <>
      {/* Topo: o medidor de Compute Units em destaque e os números dos jobs */}
      <section className={estilos.heroi} aria-label="Resumo do Colab">
        <Card glass glow className={`s-quadro ${estilos.medidor}`}>
          <span className="s-rotulo">
            <Cpu size={14} aria-hidden="true" /> [ Compute units ]
          </span>
          <div className={estilos.medidorNumero}>
            <span className={estilos.cus}>{summary.total_cu_used.toFixed(1)}</span>
            <span className={estilos.teto}>{teto !== null ? `/ ${teto} CUs` : 'CUs'}</span>
          </div>
          {parcelaDoTeto !== null ? (
            <>
              <div
                className="s-trilho"
                role="progressbar"
                aria-valuenow={summary.total_cu_used}
                aria-valuemin={0}
                aria-valuemax={teto ?? 0}
                aria-label="Progresso de CUs"
              >
                <div className="s-trilho__luz" style={{ width: `${parcelaDoTeto}%` }} />
              </div>
              <p className="s-legenda">{parcelaDoTeto.toFixed(0)}% do teto mensal do ciclo</p>
            </>
          ) : (
            <p className="s-legenda">Soma dos CUs dos jobs listados. Sem teto mensal configurado na API.</p>
          )}
        </Card>
        <div className={estilos.numeros}>
          <StatTile
            title="Jobs ativos"
            value={summary.active_jobs_count}
            subtitle="Instâncias GPU/CPU processando agora"
            badge={summary.active_jobs_count > 0 ? <StatusDot status="accent" pulse /> : undefined}
          />
          <StatTile title="Jobs concluídos" value={summary.succeeded_jobs_count} subtitle="Finalizados com artefatos salvos" />
          <StatTile
            title="Taxa de sucesso"
            value={`${((summary.succeeded_jobs_count / (finalizados || 1)) * 100).toFixed(0)}%`}
            subtitle={`${summary.failed_jobs_count} falha${summary.failed_jobs_count === 1 ? '' : 's'} no histórico recente`}
          />
        </div>
      </section>

      {/* Filtros */}
      <FilterBar
        activeFilters={filtrosAtivos}
        onRemoveFilter={(chave) => (chave === 'estado' ? setSelectedState('todos') : setSearch(''))}
        onClearAll={() => {
          setSelectedState('todos');
          setSearch('');
        }}
        totalResults={filteredJobs.length}
      >
        <label className="s-busca">
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder="Buscar por sessão, projeto, tarefa ou agente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar jobs do Colab"
          />
        </label>
        <div className="s-segmento" role="group" aria-label="Estado">
          {['todos', 'running', 'succeeded', 'failed'].map((st) => (
            <button key={st} type="button" onClick={() => setSelectedState(st)} aria-pressed={selectedState === st}>
              {NOME_DO_ESTADO[st]}
            </button>
          ))}
        </div>
      </FilterBar>

      {/* Jobs em cartões de vidro */}
      {filteredJobs.length === 0 ? (
        <VazioDesenhado
          arte="empty-events"
          titulo="Nenhum job do Colab com estes filtros"
          texto="Troque o estado ou limpe a busca para ver os outros jobs."
        />
      ) : (
        <ul className={estilos.jobs} aria-label="Jobs do Colab">
          {filteredJobs.map((job) => (
            <li key={job.id}>
              <Card glass className={`s-quadro ${estilos.job}`} data-estado={job.state}>
                <div className={estilos.jobTopo}>
                  {getStateBadge(job.state)}
                  {getRuntimeBadge(job.runtime)}
                </div>
                <div>
                  <span className={estilos.sessao}>{job.session_name}</span>
                  <p className="s-legenda">
                    {job.project_name ?? 'projeto não informado'} {job.task_title ? `• ${job.task_title}` : ''}
                  </p>
                </div>
                <dl className={estilos.jobDados}>
                  <div>
                    <dt>CUs</dt>
                    <dd>
                      <span className={estilos.jobCus}>{job.cu_used === null ? '—' : job.cu_used.toFixed(1)}</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Duração</dt>
                    <dd>
                      <Clock size={12} aria-hidden="true" /> {formatDuration(job.started_at, job.ended_at)}
                    </dd>
                  </div>
                  <div>
                    <dt>Agente</dt>
                    <dd>{job.requested_by_agent ?? '—'}</dd>
                  </div>
                </dl>
                <CardFooter className={estilos.jobRodape}>
                  <Button variant="secondary" size="sm" onClick={() => selectJob(job.id)}>
                    Ver detalhes
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      </>
      )}

      {/* Modal de Detalhes do Job */}
      {selectedJob && (
        <Dialog
          open={!!selectedJob}
          onOpenChange={(open) => !open && selectJob(null)}
          title={`Sessão: ${selectedJob.session_name}`}
          description={`ID: ${selectedJob.id} • Projeto: ${selectedJob.project_name ?? '—'}`}
        >
          <div className="space-y-4 my-2 max-h-[65vh] overflow-y-auto pr-1">
            {/* Metadados */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-zinc-950/70 rounded-lg border border-zinc-800 text-xs">
              <div>
                <span className="text-zinc-400 block font-medium">Runtime</span>
                <div className="mt-1">{getRuntimeBadge(selectedJob.runtime)}</div>
              </div>
              <div>
                <span className="text-zinc-400 block font-medium">CUs Consumidos</span>
                <span className="font-mono text-white font-semibold mt-1 block">
                  {selectedJob.cu_used === null ? '—' : selectedJob.cu_used.toFixed(2)} CUs
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block font-medium">Duração</span>
                <span className="font-mono text-zinc-300 mt-1 block">
                  {formatDuration(selectedJob.started_at, selectedJob.ended_at)}
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block font-medium">Solicitante</span>
                <span className="font-mono text-zinc-300 mt-1 block">
                  {selectedJob.requested_by_agent ?? '—'}
                </span>
              </div>
            </div>

            {/* Tarefa vinculada */}
            {selectedJob.task_title && (
              <div className="p-3 bg-zinc-950/40 rounded-lg border border-zinc-800/80 text-xs">
                <span className="text-zinc-400 block font-medium uppercase tracking-wider mb-1">
                  Tarefa Vinculada
                </span>
                <p className="text-white font-medium">{selectedJob.task_title}</p>
              </div>
            )}

            {/* Log do Repositório */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-purple-400" aria-hidden="true" />
                  Arquivo de Log no Repositório
                </span>
                {selectedJob.repo_log_path && (
                  <span className="text-xs font-mono text-zinc-400">
                    {selectedJob.repo_log_path}
                  </span>
                )}
              </div>
              {selectedJob.log_snippet ? (
                <pre className="p-3 bg-black/80 rounded-md border border-zinc-800 text-xs font-mono text-zinc-300 whitespace-pre-wrap overflow-x-auto max-h-44 leading-relaxed">
                  {selectedJob.log_snippet}
                </pre>
              ) : (
                <p className="text-xs text-zinc-400 italic">Nenhum trecho de log disponível.</p>
              )}
            </div>

            {/* Artefatos gerados (Drive) */}
            <div>
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5 mb-2">
                <HardDrive className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Artefatos no Google Drive ({selectedJob.artifacts.length})
                {detalheCarregando ? ' — carregando…' : ''}
              </span>
              {detalheErro ? (
                <p role="alert" className="text-xs text-rose-400">Não foi possível carregar os artefatos: {detalheErro}</p>
              ) : selectedJob.artifacts.length === 0 ? (
                <p className="text-xs text-zinc-400 italic">Nenhum artefato registrado para este job.</p>
              ) : (
                <div className="space-y-2">
                  {selectedJob.artifacts.map((art) => (
                    <div
                      key={art.id}
                      className="flex items-center justify-between p-2.5 bg-zinc-950 rounded-md border border-zinc-800 hover:border-zinc-700 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <div className="truncate">
                          <span className="text-xs font-mono font-medium text-white truncate block">
                            {art.name}
                          </span>
                          {art.size_bytes && (
                            <span className="text-[11px] text-zinc-400 font-mono">
                              {formatBytes(art.size_bytes)}
                            </span>
                          )}
                        </div>
                      </div>
                      {art.drive_url ? (
                        <a
                          href={art.drive_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-purple-300 bg-purple-950/60 hover:bg-purple-900/80 rounded border border-purple-800/40 transition-colors"
                        >
                          Abrir no Drive
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-zinc-800">
            <Button variant="secondary" onClick={() => selectJob(null)}>
              Fechar
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
