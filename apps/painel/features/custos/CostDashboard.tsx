'use client';

import React, { useMemo } from 'react';
import {
  Card,
  Button,
  Skeleton,
  EmptyState,
  ErrorState,
  PageHeader,
  StatTile,
  DataTable,
  Tabs,
  TabsList,
  TabTrigger,
  TabContent, rotuloDaTela } from '@painel/ui';
import type { Column } from '@painel/ui';
import { PERIODOS_EM_DIAS, percentualDeCache } from './api';
import { useCosts } from './useCosts';
import { BarraDeVidaDoCusto } from './BarraDeVidaDoCusto';
import type { UsageGroup } from './types';
import { BarChart3, Layers, Cpu, Table as TableIcon, RefreshCw } from 'lucide-react';
import estilos from './custos.module.css';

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

const COLUNAS_DO_DIA: Column<UsageGroup>[] = [
  { key: 'key', header: 'Dia' },
  { key: 'cost_usd', header: 'Custo (USD)', render: (l) => <span className={estilos.valor}>{usd(l.cost_usd)}</span> },
  { key: 'input_tokens', header: 'Entrada', render: (l) => inteiro(l.input_tokens) },
  { key: 'output_tokens', header: 'Saída', render: (l) => inteiro(l.output_tokens) },
  { key: 'cache_read_tokens', header: 'Cache lido', render: (l) => <span className={estilos.cache}>{inteiro(l.cache_read_tokens)}</span> },
  { key: 'pct', header: '% cache', render: (l) => <span className={estilos.cache}>{percentualDeCache(l).toFixed(1)}%</span> },
];

const COLUNAS_DO_MODELO: Column<UsageGroup>[] = [
  { key: 'key', header: 'Modelo', render: (m) => <span className={estilos.modelo}>{m.key}</span> },
  {
    key: 'tokens',
    header: 'Tokens',
    render: (m) => `${((m.input_tokens + m.output_tokens + m.cache_read_tokens + m.cache_write_tokens) / 1_000_000).toFixed(2)}M`,
  },
  { key: 'calls', header: 'Chamadas', render: (m) => inteiro(m.calls) },
  { key: 'cost_usd', header: 'Custo', render: (m) => <span className={estilos.valor}>{usd(m.cost_usd)}</span> },
];

export function CostDashboard() {
  const { data, loading, error, reload, dias, setDias } = useCosts(7);

  const maxDia = useMemo(() => Math.max(...(data?.by_day.map((d) => d.cost_usd) ?? [0]), 0.0001), [data]);
  const totalCamadas = useMemo(() => (data?.by_layer ?? []).reduce((s, g) => s + g.cost_usd, 0), [data]);
  const camadaPrincipal: UsageGroup | undefined = data?.by_layer[0];

  return (
    <div className={estilos.tela}>
      <PageHeader
        eyebrow={rotuloDaTela('custos')}
        title="Custos e uso"
        description="Consumo registrado pela API, por dia, por camada (scout, worker, manager) e por modelo. Valores em dólar, como o provedor cobra."
        primaryAction={
          <div className={estilos.controles}>
            <div className="s-segmento" role="group" aria-label="Período">
              {PERIODOS_EM_DIAS.map((p) => (
                <button key={p} type="button" onClick={() => setDias(p)} aria-pressed={dias === p}>
                  {p} dias
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={reload} disabled={loading} aria-label="Atualizar custos">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </Button>
          </div>
        }
      />

      {loading ? (
        <Skeleton style={{ height: '360px', borderRadius: 'var(--radius-lg)' }} />
      ) : error || !data ? (
        <ErrorState title="Erro ao carregar os custos" message={error ?? 'Resposta vazia da API.'} onRetry={reload} />
      ) : data.total.calls === 0 && data.total.cost_usd === 0 && data.by_day.length === 0 ? (
        <EmptyState
          type="primeiro-uso"
          title="Nenhum uso de LLM no período"
          description={`A API respondeu e não há chamadas registradas entre ${data.periodo.from} e ${data.periodo.to}.`}
        />
      ) : (
        <>
          {!data.agrupamentos.day || !data.agrupamentos.layer || !data.agrupamentos.model ? (
            <p role="status" className="s-aviso">
              A API devolveu só o total, sem agrupar por{' '}
              {[!data.agrupamentos.day && 'dia', !data.agrupamentos.layer && 'camada', !data.agrupamentos.model && 'modelo']
                .filter(Boolean)
                .join(', ')}
              . Os quadros desses grupos ficam vazios até o servidor entregar o agrupamento.
            </p>
          ) : null}

          {/* Topo: a barra de vida do Vega em destaque, com os quatro números ao lado */}
          <section className={estilos.heroi} aria-label="Resumo do gasto">
            <div className={estilos.vida}>
              <BarraDeVidaDoCusto gastoUsd={data.total.cost_usd} dias={data.periodo.dias} />
            </div>
            <div className={estilos.numeros}>
              <StatTile
                glow
                title="Total no período"
                value={usd(data.total.cost_usd)}
                subtitle={`${data.periodo.from} a ${data.periodo.to} · ${inteiro(data.total.calls)} chamadas`}
                sparklineData={data.by_day.length > 1 ? data.by_day.map((d) => d.cost_usd) : undefined}
              />
              <StatTile
                title="Leitura de cache"
                value={`${percentualDeCache(data.total).toFixed(1)}%`}
                subtitle={`${inteiro(data.total.cache_read_tokens)} tokens lidos do cache`}
              />
              <StatTile title="Gasto hoje" value={usd(data.hoje.cost_usd)} subtitle={`${inteiro(data.hoje.calls)} chamadas hoje`} />
              <StatTile
                title="Camada principal"
                value={camadaPrincipal ? camadaPrincipal.key : '—'}
                subtitle={
                  camadaPrincipal && totalCamadas > 0
                    ? `${((camadaPrincipal.cost_usd / totalCamadas) * 100).toFixed(1)}% do custo do período`
                    : 'Sem agrupamento por camada'
                }
              />
            </div>
          </section>

          {/* Evolução diária: gráfico e tabela em abas */}
          <Card glass className="s-quadro">
            <Tabs defaultValue="grafico">
              <div className={estilos.quadroTopo}>
                <div>
                  <span className="s-rotulo">[ Evolução diária · {data.periodo.dias} dias ]</span>
                  <p className="s-legenda">Custo em dólar por dia (fuso de São Paulo) e parcela lida do cache.</p>
                </div>
                <TabsList aria-label="Ver como">
                  <TabTrigger value="grafico">
                    <BarChart3 size={14} aria-hidden="true" /> Gráfico
                  </TabTrigger>
                  <TabTrigger value="tabela">
                    <TableIcon size={14} aria-hidden="true" /> Tabela
                  </TabTrigger>
                </TabsList>
              </div>

              {data.by_day.length === 0 ? (
                <p className="s-legenda">Sem série diária para o período.</p>
              ) : (
                <>
                  <TabContent value="grafico">
                    <div
                      className={estilos.grafico}
                      role="img"
                      aria-label={`Gráfico de barras com o custo diário de ${data.periodo.from} a ${data.periodo.to}. A tabela tem os mesmos valores.`}
                    >
                      {data.by_day.map((ponto) => (
                        <div key={ponto.key} className={estilos.coluna}>
                          <span className={estilos.colunaValor}>{usd(ponto.cost_usd)}</span>
                          <div className={estilos.barra} style={{ height: `${Math.max(4, (ponto.cost_usd / maxDia) * 100)}%` }} />
                          <span className={estilos.colunaDia}>{ponto.key.split('-').slice(1).join('/')}</span>
                          <span className={estilos.cache}>{percentualDeCache(ponto).toFixed(0)}% cache</span>
                        </div>
                      ))}
                    </div>
                  </TabContent>
                  <TabContent value="tabela">
                    <DataTable columns={COLUNAS_DO_DIA} data={data.by_day} keyExtractor={(l) => l.key} />
                    <p className={estilos.totalDaTabela}>
                      Total · {usd(data.total.cost_usd)} · {inteiro(data.total.input_tokens)} entrada ·{' '}
                      {inteiro(data.total.output_tokens)} saída · {percentualDeCache(data.total).toFixed(1)}% cache
                    </p>
                  </TabContent>
                </>
              )}
            </Tabs>
          </Card>

          {/* Por camada e por modelo */}
          <div className={estilos.dupla}>
            <Card glass className="s-quadro">
              <span className="s-rotulo">
                <Layers size={14} aria-hidden="true" /> [ Custos por camada ]
              </span>
              <p className="s-legenda">Distribuição do gasto entre triagem, execução e gestão.</p>
              {data.by_layer.length === 0 ? (
                <p className="s-legenda">Sem dados por camada neste período.</p>
              ) : (
                <ul className={estilos.camadas}>
                  {data.by_layer.map((camada) => {
                    const pct = totalCamadas > 0 ? (camada.cost_usd / totalCamadas) * 100 : 0;
                    return (
                      <li key={camada.key}>
                        <div className={estilos.camadaLinha}>
                          <span className={estilos.camadaNome}>{ROTULO_DA_CAMADA[camada.key] ?? camada.key}</span>
                          <span className={estilos.valor}>
                            {pct.toFixed(1)}% · {usd(camada.cost_usd)}
                          </span>
                        </div>
                        <div
                          className="s-trilho"
                          role="progressbar"
                          aria-valuenow={Math.round(pct)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Percentual de custo da camada ${camada.key}`}
                        >
                          <div className="s-trilho__luz" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="s-legenda">{inteiro(camada.calls)} requisições</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            <Card glass className="s-quadro">
              <span className="s-rotulo">
                <Cpu size={14} aria-hidden="true" /> [ Consumo por modelo ]
              </span>
              <p className="s-legenda">Tokens e custo apurados por identificador de modelo.</p>
              <DataTable
                columns={COLUNAS_DO_MODELO}
                data={data.by_model}
                keyExtractor={(m) => m.key}
                emptyTitle="Sem dados por modelo neste período"
                emptyDescription="A API não agrupou o uso por modelo."
              />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
