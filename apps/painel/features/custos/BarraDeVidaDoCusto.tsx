'use client';

import React, { useEffect, useId, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@painel/ui';
import { VegaLifeBar } from '@painel/vega';
import { Gauge } from 'lucide-react';
import {
  OPCOES_A_PARTIR_DE,
  PREFERENCIA_PADRAO,
  deveMostrarBarra,
  gravarPreferencia,
  lerPreferencia,
  tetoDoPeriodo,
  type EscopoDoLimite,
  type PreferenciaDaBarra,
} from './barra-de-vida';

function usd(v: number): string {
  return `US$ ${v.toFixed(2)}`;
}

/** Barra de vida do custo do período (as três barras do Vega) e a configuração dela, feita pelo Gabriel. */
export function BarraDeVidaDoCusto({ gastoUsd, dias }: { gastoUsd: number; dias: number }) {
  const id = useId();
  // Começa no padrão (igual no servidor e no cliente) e lê a preferência depois de montar.
  const [pref, setPref] = useState<PreferenciaDaBarra>(PREFERENCIA_PADRAO);
  useEffect(() => setPref(lerPreferencia()), []);

  const mudar = (parcial: Partial<PreferenciaDaBarra>) => {
    const nova = { ...pref, ...parcial };
    setPref(nova);
    gravarPreferencia(nova);
  };

  const teto = tetoDoPeriodo(pref, dias);
  const mostrar = deveMostrarBarra(pref, gastoUsd, dias);

  return (
    <Card className="bg-zinc-900/60 border-zinc-800" data-testid="barra-de-vida-custo">
      <CardHeader className="p-4 pb-3 border-b border-zinc-800">
        <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
          <Gauge className="w-4 h-4 text-purple-400" aria-hidden="true" />
          Barra de vida do custo
        </CardTitle>
        <CardDescription className="text-xs text-zinc-400">
          Você escolhe se ela aparece, o limite e a partir de quando ela surge. Vale só neste navegador.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-4 text-xs text-zinc-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={pref.ligada}
              onChange={(e) => mudar({ ligada: e.target.checked })}
              aria-describedby={`${id}-estado`}
            />
            Mostrar a barra de vida
          </label>

          <label className="flex flex-col gap-1">
            <span>Limite (US$)</span>
            <input
              type="number"
              min={0}
              step={0.5}
              inputMode="decimal"
              value={pref.limiteUsd > 0 ? pref.limiteUsd : ''}
              placeholder="ex.: 5"
              onChange={(e) => {
                const v = Number(e.target.value);
                mudar({ limiteUsd: Number.isFinite(v) && v > 0 ? v : 0 });
              }}
              className="w-28 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 font-mono text-white"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span>O limite vale</span>
            <select
              value={pref.escopo}
              onChange={(e) => mudar({ escopo: e.target.value as EscopoDoLimite })}
              className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-white"
            >
              <option value="dia">por dia</option>
              <option value="periodo">para o período mostrado</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span>Aparecer a partir de</span>
            <select
              value={pref.aPartirDe}
              onChange={(e) => mudar({ aPartirDe: Number(e.target.value) })}
              className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-white"
            >
              {OPCOES_A_PARTIR_DE.map((o) => (
                <option key={o} value={o}>
                  {o === 0 ? 'sempre' : `${o}% do limite`}
                </option>
              ))}
            </select>
          </label>
        </div>

        {mostrar ? (
          <VegaLifeBar valor={gastoUsd} teto={teto} rotulo={`Custo dos últimos ${dias} dias`} formatar={usd} />
        ) : (
          <p id={`${id}-estado`} className="text-xs text-zinc-400">
            {!pref.ligada
              ? 'Barra desligada.'
              : teto <= 0
                ? 'Defina um limite para a barra aparecer.'
                : `Escondida até o gasto passar de ${pref.aPartirDe}% do limite (${usd((teto * pref.aPartirDe) / 100)} de ${usd(teto)}).`}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
