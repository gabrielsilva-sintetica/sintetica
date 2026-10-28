'use client';

import React, { useMemo, useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  Skeleton,
  EmptyState,
} from '@painel/ui';
import { PERIODOS_EM_DIAS, percentualDeCache } from './api';
import { useCosts } from './useCosts';
import { BarraDeVidaDoCusto } from './BarraDeVidaDoCusto';
import type { UsageGroup } from './types';
import { BarChart3, DollarSign, Layers, Cpu, Table as TableIcon, Sparkles, Zap, Clock, RefreshCw } from 'lucide-react';

const ROTULO_DA_CAMADA: Record<string, string> = {
  scout: 'Scout (triagem e leitura rápida)',
  worker: 'Worker (execução e código)',
  manager: 'Manager (arquitetura e avaliação)',
};

function usd(v: number): string {
  return `US$ ${v.toFixed(Math.abs(v) < 0.01 && v !== 0 ? 4 : 2)}`;
}

function inteiro(v: number): string {
  return v.toLocaleString('pt-BR');
}

export function CostDashboard() {
  const { data, loading, error, reload, dias, setDias } = useCosts(7);
  const [activeView, setActiveView] = useState<'grafico' | 'tabela'>('grafico');

  const maxDia = useMemo(() => Math.max(...(data?.by_day.map((d) => d.cost_usd) ?? [0]), 0.0001), [data]);
  const totalCamadas = useMemo(() => (data?.by_layer ?? []).reduce((s, g) => s + g.cost_usd, 0), [data]);
  const camadaPrincipal: UsageGroup | undefined = data?.by_layer[0];

  return (
    <div className="space-y-6">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-purple-400" aria-hidden="true" />
            Custos, Uso de LLM e Cache
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Consumo registrado pela API, por dia, por camada (scout, worker, manager) e por modelo. Valores em dólar, como o provedor cobra.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-950 p-1 rounded-md border border-zinc-800" role="group" aria-label="Período">
            {PERIODOS_EM_DIAS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDias(p)}
                aria-pressed={dias === p}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  dias === p ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {p} dias
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={reload} disabled={loading} aria-label="Atualizar custos">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </Button>
        </div>
      </div>

      {loading ? (
        <Skeleton style={{ height: '360px', borderRadius: 'var(--radius-lg)' }} />
      ) : error || !data ? (
        <EmptyState
          title="Erro ao carregar os custos"
          description={error ?? 'Resposta vazia da API.'}
          actionLabel="Tentar de novo"
          onAction={reload}
        />
      ) : data.total.calls === 0 && data.total.cost_usd === 0 && data.by_day.length === 0 ? (
        <EmptyState
          type="primeiro-uso"
          title="Nenhum uso de LLM no período"
          description={`A API respondeu e não há chamadas registradas entre ${data.periodo.from} e ${data.periodo.to}.`}
        />
      ) : (
        <>
          {!data.agrupamentos.day || !data.agrupamentos.layer || !data.agrupamentos.model ? (
            <p role="status" className="text-xs text-amber-300 border border-amber-700/50 rounded-md p-3 bg-amber-950/30">
              A API devolveu só o total, sem agrupar por {[!data.agrupamentos.day && 'dia', !data.agrupamentos.layer && 'camada', !data.agrupamentos.model && 'modelo'].filter(Boolean).join(', ')}. Os quadros desses grupos ficam vazios até o servidor entregar o agrupamento.
            </p>
          ) : null}

          <BarraDeVidaDoCusto gastoUsd={data.total.cost_usd} dias={data.periodo.dias} />

          {/* Indicadores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-4 pb-2">
                <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
                  <span>Total no período</span>
                  <DollarSign className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                </CardDescription>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-mono font-bold text-white">{usd(data.total.cost_usd)}</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xs text-zinc-400 mt-2 font-mono">
                  {data.periodo.from} a {data.periodo.to} • {inteiro(data.total.calls)} chamadas
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-4 pb-2">
                <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
                  <span>Leitura de cache</span>
                  <Zap className="w-4 h-4 text-purple-400" aria-hidden="true" />
                </CardDescription>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-mono font-bold text-purple-400">{percentualDeCache(data.total).toFixed(1)}%</span>
                  <Badge variant="neutral" className="text-[10px] font-mono">
                    dos tokens de entrada
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xs text-zinc-400 mt-2 font-mono">{inteiro(data.total.cache_read_tokens)} tokens lidos do cache</p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-4 pb-2">
                <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
                  <span>Gasto hoje</span>
                  <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
                </CardDescription>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-mono font-bold text-white">{usd(data.hoje.cost_usd)}</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xs text-zinc-400 mt-2 font-mono">{inteiro(data.hoje.calls)} chamadas hoje</p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-4 pb-2">
                <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
                  <span>Camada principal</span>
                  <Layers className="w-4 h-4 text-purple-400" aria-hidden="true" />
                </CardDescription>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-mono font-bold text-white">{camadaPrincipal ? camadaPrincipal.key : '—'}</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-xs text-zinc-400 mt-2">
                  {camadaPrincipal && totalCamadas > 0
                    ? `${((camadaPrincipal.cost_usd / totalCamadas) * 100).toFixed(1)}% do custo do período`
                    : 'Sem agrupamento por camada'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Evolução diária */}
          <Card className="bg-zinc-900/60 border-zinc-800">
            <CardHeader className="p-5 pb-3 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" aria-hidden="true" />
                  Evolução diária ({data.periodo.dias} dias)
                </CardTitle>
                <CardDescription className="text-xs text-zinc-400 mt-0.5">
                  Custo em dólar por dia (fuso de São Paulo) e parcela lida do cache.
                </CardDescription>
              </div>

              <div className="flex items-center bg-zinc-950 p-1 rounded-md border border-zinc-800">
                <button
                  onClick={() => setActiveView('grafico')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    activeView === 'grafico' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                  aria-pressed={activeView === 'grafico'}
                >
                  <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Gráfico
                </button>
                <button
                  onClick={() => setActiveView('tabela')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    activeView === 'tabela' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                  aria-pressed={activeView === 'tabela'}
                >
                  <TableIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  Tabela
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-5">
              {data.by_day.length === 0 ? (
                <p className="text-sm text-zinc-400">Sem série diária para o período.</p>
              ) : activeView === 'grafico' ? (
                <div
                  className="w-full h-64 bg-zinc-950/80 rounded-lg p-4 border border-zinc-800 flex items-end justify-between gap-2 sm:gap-6"
                  role="img"
                  aria-label={`Gráfico de barras com o custo diário de ${data.periodo.from} a ${data.periodo.to}. A tabela tem os mesmos valores.`}
                >
                  {data.by_day.map((ponto) => {
                    const altura = Math.max(4, (ponto.cost_usd / maxDia) * 100);
                    return (
                      <div key={ponto.key} className="flex-1 flex flex-col items-center h-full justify-end">
                        <span className="text-[11px] font-mono text-purple-300 mb-1 font-semibold">{usd(ponto.cost_usd)}</span>
                        <div className="w-full max-w-[48px] bg-zinc-800 rounded-t-md overflow-hidden flex flex-col justify-end" style={{ height: `${altura}%` }}>
                          <div className="w-full h-full bg-gradient-to-t from-purple-900 to-purple-500 rounded-t-md" />
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 mt-2">{ponto.key.split('-').slice(1).join('/')}</span>
                        <span className="text-[10px] font-mono text-emerald-400/90">{percentualDeCache(ponto).toFixed(0)}% cache</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs" aria-label="Custos e tokens por dia">
                      <caption className="sr-only">
                        Custo e tokens por dia entre {data.periodo.from} e {data.periodo.to}
                      </caption>
                      <thead>
                        <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 font-mono font-medium">
                          <th scope="col" className="py-2.5 px-3">Dia</th>
                          <th scope="col" className="py-2.5 px-3">Custo (USD)</th>
                          <th scope="col" className="py-2.5 px-3">Entrada</th>
                          <th scope="col" className="py-2.5 px-3">Saída</th>
                          <th scope="col" className="py-2.5 px-3">Cache lido</th>
                          <th scope="col" className="py-2.5 px-3 text-right">% cache</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 font-mono">
                        {data.by_day.map((linha) => (
                          <tr key={linha.key} className="hover:bg-zinc-900/40">
                            <td className="py-2 px-3 text-white font-medium">{linha.key}</td>
                            <td className="py-2 px-3 text-purple-300 font-semibold">{usd(linha.cost_usd)}</td>
                            <td className="py-2 px-3 text-zinc-300">{inteiro(linha.input_tokens)}</td>
                            <td className="py-2 px-3 text-zinc-300">{inteiro(linha.output_tokens)}</td>
                            <td className="py-2 px-3 text-emerald-400">{inteiro(linha.cache_read_tokens)}</td>
                            <td className="py-2 px-3 text-right font-semibold text-emerald-400">{percentualDeCache(linha).toFixed(1)}%</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-zinc-700 bg-zinc-900/80 font-mono font-semibold text-white">
                          <td className="py-2.5 px-3">Total</td>
                          <td className="py-2.5 px-3 text-purple-300">{usd(data.total.cost_usd)}</td>
                          <td className="py-2.5 px-3 text-zinc-300">{inteiro(data.total.input_tokens)}</td>
                          <td className="py-2.5 px-3 text-zinc-300">{inteiro(data.total.output_tokens)}</td>
                          <td className="py-2.5 px-3 text-emerald-400">{inteiro(data.total.cache_read_tokens)}</td>
                          <td className="py-2.5 px-3 text-right text-emerald-400">{percentualDeCache(data.total).toFixed(1)}%</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Por camada e por modelo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-4 pb-3 border-b border-zinc-800">
                <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" aria-hidden="true" />
                  Custos por camada
                </CardTitle>
                <CardDescription className="text-xs text-zinc-400">Distribuição do gasto entre triagem, execução e gestão.</CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {data.by_layer.length === 0 ? (
                  <p className="text-xs text-zinc-400">Sem dados por camada neste período.</p>
                ) : (
                  data.by_layer.map((camada) => {
                    const pct = totalCamadas > 0 ? (camada.cost_usd / totalCamadas) * 100 : 0;
                    return (
                      <div key={camada.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white">{ROTULO_DA_CAMADA[camada.key] ?? camada.key}</span>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-zinc-400">{pct.toFixed(1)}%</span>
                            <span className="font-semibold text-purple-300">{usd(camada.cost_usd)}</span>
                          </div>
                        </div>
                        <div
                          className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden"
                          role="progressbar"
                          aria-valuenow={Math.round(pct)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Percentual de custo da camada ${camada.key}`}
                        >
                          <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="text-[11px] text-zinc-400 font-mono text-right">{inteiro(camada.calls)} requisições</div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-4 pb-3 border-b border-zinc-800">
                <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Consumo por modelo
                </CardTitle>
                <CardDescription className="text-xs text-zinc-400">Tokens e custo apurados por identificador de modelo.</CardDescription>
              </CardHeader>
              <CardContent className="p-4">
                {data.by_model.length === 0 ? (
                  <p className="text-xs text-zinc-400">Sem dados por modelo neste período.</p>
                ) : (
                  <div className="divide-y divide-zinc-800 text-xs">
                    {data.by_model.map((m) => (
                      <div key={m.key} className="py-3 flex items-center justify-between">
                        <div>
                          <span className="font-mono font-medium text-white block">{m.key}</span>
                          <span className="text-[11px] text-zinc-400 font-mono">
                            {((m.input_tokens + m.output_tokens + m.cache_read_tokens + m.cache_write_tokens) / 1_000_000).toFixed(2)}M tokens • {inteiro(m.calls)} chamadas
                          </span>
                        </div>
                        <div className="text-right font-mono">
                          <span className="font-semibold text-purple-300 block">{usd(m.cost_usd)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
