'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  StatusDot,
  Dialog,
  Skeleton,
  EmptyState,
} from '@painel/ui';
import { ColabJob } from './types';
import { useColabJobs } from './useColabJobs';
import { useAgora } from '../../lib/use-agora';
import { Cpu, HardDrive, FileText, ExternalLink, Clock, CheckCircle2, Search } from 'lucide-react';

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
      return <span className="inline-block px-2 py-0.5 rounded text-xs font-mono font-medium bg-purple-950/60 text-purple-300 border border-purple-800/40">GPU A100</span>;
    }
    if (runtime.includes('t4')) {
      return <span className="inline-block px-2 py-0.5 rounded text-xs font-mono font-medium bg-blue-950/60 text-blue-300 border border-blue-800/40">GPU T4</span>;
    }
    return <span className="inline-block px-2 py-0.5 rounded text-xs font-mono font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">CPU</span>;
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

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="w-7 h-7 text-purple-400" aria-hidden="true" />
            Google Colab — Sessões e Runtimes
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Monitoramento de instâncias remotas, consumo de Compute Units (CUs), logs e artefatos gerados no Google Drive.
          </p>
        </div>
      </div>

      {loading ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : error || !summary ? (
        <EmptyState
          title="Erro ao carregar os jobs do Colab"
          description={error ?? 'Resposta vazia da API.'}
          actionLabel="Tentar de novo"
          onAction={reload}
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          type="primeiro-uso"
          title="Nenhum job do Colab ainda"
          description="A API respondeu e não há sessões do Colab registradas."
        />
      ) : (
      <>
      {/* Cartões de Indicadores (KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
              Total CUs Utilizados
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-white">
                {summary.total_cu_used.toFixed(1)}
              </span>
              <span className="text-xs font-mono text-zinc-400">
                {summary.cu_budget_monthly !== null ? `/ ${summary.cu_budget_monthly} CUs` : 'CUs'}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {summary.cu_budget_monthly !== null && summary.cu_budget_monthly > 0 ? (
              <>
                <div className="w-full bg-zinc-800 rounded-full h-1.5 mt-2 overflow-hidden" role="progressbar" aria-valuenow={summary.total_cu_used} aria-valuemin={0} aria-valuemax={summary.cu_budget_monthly} aria-label="Progresso de CUs">
                  <div
                    className="bg-purple-500 h-1.5 rounded-full"
                    style={{ width: `${Math.min(100, (summary.total_cu_used / summary.cu_budget_monthly) * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  {((summary.total_cu_used / summary.cu_budget_monthly) * 100).toFixed(0)}% do teto mensal do ciclo
                </p>
              </>
            ) : (
              <p className="text-xs text-zinc-400 mt-2">Soma dos CUs dos jobs listados. Sem teto mensal configurado na API.</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
              Jobs Ativos
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-purple-400">
                {summary.active_jobs_count}
              </span>
              <StatusDot status="accent" pulse={true} />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400 mt-2">Instâncias GPU/CPU processando tarefas agora</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
              Jobs Concluídos
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-emerald-400">
                {summary.succeeded_jobs_count}
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400 mt-2">Execuções finalizadas com artefatos salvos</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
              Taxa de Sucesso
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-white">
                {((summary.succeeded_jobs_count / (summary.succeeded_jobs_count + summary.failed_jobs_count || 1)) * 100).toFixed(0)}%
              </span>
              <span className="text-xs text-rose-400 font-mono">
                {summary.failed_jobs_count} falha
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400 mt-2">Histórico recente de estabilidade das sessões</p>
          </CardContent>
        </Card>
      </div>

      {/* Barra de Filtros e Busca */}
      <Card className="bg-zinc-900/40 border-zinc-800">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar por sessão, projeto, tarefa ou agente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-md pl-9 pr-3 py-2 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
              aria-label="Buscar jobs do Colab"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400 mr-1 font-medium">Estado:</span>
            {['todos', 'running', 'succeeded', 'failed'].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedState(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  selectedState === st
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
                aria-pressed={selectedState === st}
              >
                {st === 'todos' ? 'Todos' : st === 'running' ? 'Em execução' : st === 'succeeded' ? 'Concluídos' : 'Falhas'}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lista / Tabela de Jobs */}
      <Card className="bg-zinc-900/50 border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" aria-label="Tabela de jobs do Colab">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-xs font-medium text-zinc-400 uppercase tracking-wider font-mono">
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Sessão / Projeto</th>
                <th className="py-3 px-4">Runtime</th>
                <th className="py-3 px-4">CUs Usados</th>
                <th className="py-3 px-4">Duração</th>
                <th className="py-3 px-4">Agente</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-400">
                    Nenhum job do Colab encontrado com os filtros atuais.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getStateBadge(job.state)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white flex items-center gap-1.5">
                        <span className="font-mono text-xs text-purple-300">{job.session_name}</span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {job.project_name ?? 'projeto não informado'} {job.task_title ? `• ${job.task_title}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getRuntimeBadge(job.runtime)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-zinc-300">
                      <span className="font-semibold text-white">{job.cu_used === null ? '—' : job.cu_used.toFixed(1)}</span> CUs
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-xs text-zinc-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                        {formatDuration(job.started_at, job.ended_at)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-zinc-400">
                      {job.requested_by_agent ?? '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => selectJob(job.id)}
                        className="text-xs h-8 px-2.5"
                      >
                        Ver detalhes
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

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
