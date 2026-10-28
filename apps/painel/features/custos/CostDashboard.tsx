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
} from '@painel/ui';
import { CostDashboardData } from './types';
import {
  BarChart3,
  TrendingDown,
  DollarSign,
  Layers,
  Cpu,
  Table as TableIcon,
  Sparkles,
  Zap,
  Clock,
} from 'lucide-react';

interface CostDashboardProps {
  initialData: CostDashboardData;
}

export function CostDashboard({ initialData }: CostDashboardProps) {
  const [data] = useState<CostDashboardData>(initialData);
  const [activeView, setActiveView] = useState<'grafico' | 'tabela'>('grafico');
  const [groupBy, setGroupBy] = useState<'dia' | 'camada' | 'modelo'>('dia');

  // Cálculos do gráfico SVG
  const maxDayCost = useMemo(() => {
    return Math.max(...data.daily_series.map((d) => d.cost_brl), 10);
  }, [data.daily_series]);

  return (
    <div className="space-y-6">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-purple-400" aria-hidden="true" />
            Custos, Uso de LLM e Economia de Cache
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Controle financeiro por camada (scout, worker, manager), consumo diário, tetos de segurança e telemetria de cache.
          </p>
        </div>
      </div>

      {/* Cartões de Indicadores (KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Mês vs Limite do Workspace */}
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
              <span>Mês Atual vs Limite</span>
              <DollarSign className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-white">
                R$ {data.month_total_brl.toFixed(2)}
              </span>
              <span className="text-xs font-mono text-zinc-400">
                / R$ {data.month_budget_limit_brl.toFixed(2)}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div
              className="w-full bg-zinc-800 rounded-full h-1.5 mt-2 overflow-hidden"
              role="progressbar"
              aria-valuenow={data.month_consumed_percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Limite mensal de custos"
            >
              <div
                className="bg-emerald-500 h-1.5 rounded-full"
                style={{ width: `${Math.min(100, data.month_consumed_percentage)}%` }}
              />
            </div>
            <p className="text-xs text-zinc-400 mt-2 font-mono">
              {data.month_consumed_percentage.toFixed(1)}% do teto mensal do workspace
            </p>
          </CardContent>
        </Card>

        {/* % de Cache Lido e Economia */}
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
              <span>Cache Hit Rate</span>
              <Zap className="w-4 h-4 text-purple-400" aria-hidden="true" />
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-purple-400">
                {data.overall_cache_read_percentage.toFixed(1)}%
              </span>
              <Badge variant="ok" className="text-[10px] font-mono">
                Economia Alta
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1 font-mono">
              <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              Economia estimada: R$ {data.estimated_cache_savings_brl.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        {/* Custo Hoje vs Teto de Conversa */}
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
              <span>Gasto Hoje</span>
              <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-white">
                R$ {data.today_total_brl.toFixed(2)}
              </span>
              <span className="text-xs font-mono text-zinc-400">
                / teto R$ {data.today_conversation_ceiling_brl.toFixed(2)}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div
              className="w-full bg-zinc-800 rounded-full h-1.5 mt-2 overflow-hidden"
              role="progressbar"
              aria-valuenow={data.today_total_brl}
              aria-valuemin={0}
              aria-valuemax={data.today_conversation_ceiling_brl}
              aria-label="Teto diário"
            >
              <div
                className="bg-purple-500 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (data.today_total_brl / data.today_conversation_ceiling_brl) * 100
                  )}%`,
                }}
              />
            </div>
            <p className="text-xs text-zinc-400 mt-2 font-mono">
              {(
                (data.today_total_brl / data.today_conversation_ceiling_brl) *
                100
              ).toFixed(0)}% do teto seguro diário
            </p>
          </CardContent>
        </Card>

        {/* Camada Predominante */}
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center justify-between">
              <span>Camada Principal</span>
              <Layers className="w-4 h-4 text-purple-400" aria-hidden="true" />
            </CardDescription>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-mono font-bold text-white">Worker</span>
              <span className="text-xs font-mono text-purple-400">Sonnet 3.7</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400 mt-2">
              68.9% do custo gerado na camada de execução e código
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Seção Principal: Gráfico de Evolução Diária + Alternativa em Tabela */}
      <Card className="bg-zinc-900/60 border-zinc-800">
        <CardHeader className="p-5 pb-3 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" aria-hidden="true" />
              Evolução Diária de Custos e Cache (Últimos 7 dias)
            </CardTitle>
            <CardDescription className="text-xs text-zinc-400 mt-0.5">
              Valores em Reais (R$) com proporção de leitura em cache.
            </CardDescription>
          </div>

          {/* Alternador de Visão Gráfica × Tabular (Acessibilidade) */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-zinc-950 p-1 rounded-md border border-zinc-800">
              <button
                onClick={() => setActiveView('grafico')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeView === 'grafico'
                    ? 'bg-purple-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
                aria-pressed={activeView === 'grafico'}
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                Gráfico
              </button>
              <button
                onClick={() => setActiveView('tabela')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeView === 'tabela'
                    ? 'bg-purple-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
                aria-pressed={activeView === 'tabela'}
              >
                <TableIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Tabela Acessível
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          {activeView === 'grafico' ? (
            <div className="space-y-4">
              {/* Gráfico SVG de Barras Customizado (Sem pacotes pesados) */}
              <div
                className="w-full h-64 bg-zinc-950/80 rounded-lg p-4 border border-zinc-800 flex items-end justify-between gap-2 sm:gap-6"
                role="img"
                aria-label="Gráfico de barras ilustrando custos diários de 22 a 28 de outubro de 2026. A alternativa completa em tabela está disponível abaixo."
              >
                {data.daily_series.map((point) => {
                  const heightPct = Math.max(12, (point.cost_brl / maxDayCost) * 100);
                  const formattedDate = point.date.split('-').slice(1).join('/');
                  return (
                    <div
                      key={point.date}
                      className="flex-1 flex flex-col items-center h-full justify-end group"
                    >
                      {/* Tooltip inline */}
                      <span className="text-[11px] font-mono text-purple-300 mb-1 opacity-80 group-hover:opacity-100 font-semibold">
                        R$ {point.cost_brl.toFixed(0)}
                      </span>

                      {/* Barra */}
                      <div className="w-full max-w-[48px] bg-zinc-800 rounded-t-md overflow-hidden flex flex-col justify-end transition-all group-hover:brightness-110">
                        <div
                          className="w-full bg-gradient-to-t from-purple-900 to-purple-500 rounded-t-md relative"
                          style={{ height: `${heightPct}%` }}
                        >
                          {/* Indicador de cache na barra */}
                          <div
                            className="absolute top-0 inset-x-0 bg-emerald-400/80 h-1"
                            title={`Cache: ${point.cache_percentage}%`}
                          />
                        </div>
                      </div>

                      {/* Rótulo de Data */}
                      <span className="text-[11px] font-mono text-zinc-400 mt-2">
                        {formattedDate}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400/90">
                        {point.cache_percentage}% cch
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Legenda do Gráfico */}
              <div className="flex flex-wrap items-center justify-between text-xs text-zinc-400 pt-1 font-mono">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-purple-500 inline-block" />
                    Custo Total Diário (R$)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-emerald-400 inline-block" />
                    % Tokens Lidos em Cache
                  </span>
                </div>
                <span className="text-zinc-400">
                  Taxa de conversão: USD 1.00 = R$ {data.usd_to_brl_rate.toFixed(2)}
                </span>
              </div>
            </div>
          ) : null}

          {/* TABELA ACESSÍVEL (Sempre renderizada para leitores de tela quando solicitada, ou visível) */}
          <div className={activeView === 'tabela' ? 'block' : 'mt-6'}>
            <div className="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950">
              <div className="p-3 bg-zinc-900/60 border-b border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
                  Tabela Detalhada de Uso e Tokens por Dia
                </span>
                <span className="text-[11px] text-zinc-400 font-mono">
                  Alternativa acessível compatível com WCAG AA
                </span>
              </div>

              <div className="overflow-x-auto">
                <table
                  className="w-full text-left border-collapse text-xs"
                  aria-label="Tabela detalhada de custos e consumo de tokens"
                >
                  <caption className="sr-only">
                    Relatório diário de custos de LLM e tokens lidos do cache entre 22 e 28 de outubro de 2026
                  </caption>
                  <thead>
                    <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 font-mono font-medium">
                      <th scope="col" className="py-2.5 px-3">Data</th>
                      <th scope="col" className="py-2.5 px-3">Custo (R$)</th>
                      <th scope="col" className="py-2.5 px-3">Custo (USD)</th>
                      <th scope="col" className="py-2.5 px-3">Input Tokens</th>
                      <th scope="col" className="py-2.5 px-3">Output Tokens</th>
                      <th scope="col" className="py-2.5 px-3">Cache Read</th>
                      <th scope="col" className="py-2.5 px-3 text-right">% Cache</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 font-mono">
                    {data.daily_series.map((row) => (
                      <tr key={row.date} className="hover:bg-zinc-900/40">
                        <td className="py-2 px-3 text-white font-medium">{row.date}</td>
                        <td className="py-2 px-3 text-purple-300 font-semibold">
                          R$ {row.cost_brl.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-zinc-400">${row.cost_usd.toFixed(2)}</td>
                        <td className="py-2 px-3 text-zinc-300">
                          {row.input_tokens.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-2 px-3 text-zinc-300">
                          {row.output_tokens.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-2 px-3 text-emerald-400">
                          {row.cache_read_tokens.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-emerald-400">
                          {row.cache_percentage.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-zinc-700 bg-zinc-900/80 font-mono font-semibold text-white">
                      <td className="py-2.5 px-3">Total do Período</td>
                      <td className="py-2.5 px-3 text-purple-300">
                        R${' '}
                        {data.daily_series
                          .reduce((acc, cur) => acc + cur.cost_brl, 0)
                          .toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-300">
                        $
                        {data.daily_series
                          .reduce((acc, cur) => acc + cur.cost_usd, 0)
                          .toFixed(2)}
                      </td>
                      <td colSpan={3} className="py-2.5 px-3 text-right text-zinc-400">
                        Média de Cache:
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-400">
                        {data.overall_cache_read_percentage.toFixed(1)}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grade de Detalhamento: Por Camada e Por Modelo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Detalhamento por Camada */}
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-3 border-b border-zinc-800">
            <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" aria-hidden="true" />
              Custos por Camada Arquitetural
            </CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Distribuição do orçamento entre triagem, execução e gestão.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {data.by_layer.map((layer) => (
              <div key={layer.layer} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">{layer.label}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-zinc-400">{layer.percentage}%</span>
                    <span className="font-semibold text-purple-300">
                      R$ {layer.cost_brl.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div
                  className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={layer.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Percentual de custo da camada ${layer.label}`}
                >
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${layer.percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                  <span>modelo: {layer.model}</span>
                  <span>{layer.requests_count} requisições</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Detalhamento por Modelo */}
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-3 border-b border-zinc-800">
            <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Consumo por Modelo de IA
            </CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Volume total de tokens e custo apurado por identificador de modelo.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="divide-y divide-zinc-800 text-xs">
              {data.by_model.map((m) => (
                <div key={m.model} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-medium text-white block">
                      {m.model}
                    </span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {(m.tokens_total / 1000000).toFixed(2)}M tokens processados
                    </span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-semibold text-purple-300 block">
                      R$ {m.cost_brl.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-zinc-400">${m.cost_usd.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
