'use client';

import React, { useEffect, useId, useState } from 'react';
import { Card, Seletor } from '@painel/ui';
import { VegaLifeBar, VegaMarca } from '@painel/vega';
import estilos from './custos.module.css';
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
    <Card glass glow className={`s-quadro ${estilos.vidaCartao}`} data-testid="barra-de-vida-custo">
      <div className={estilos.vidaTopo}>
        <VegaMarca modo="monograma" tamanho={44} decorativo />
        <div>
          <span className="s-rotulo">[ Vida do Vega ]</span>
          <h2 className={estilos.vidaTitulo}>Barra de vida do custo</h2>
        </div>
      </div>

      <div className={estilos.vidaPalco}>
        {mostrar ? (
          <VegaLifeBar valor={gastoUsd} teto={teto} rotulo={`Custo dos últimos ${dias} dias`} formatar={usd} />
        ) : (
          <>
            <span className={estilos.vidaGasto}>{usd(gastoUsd)}</span>
            <p id={`${id}-estado`} className="s-legenda">
              {!pref.ligada
                ? 'Barra desligada.'
                : teto <= 0
                  ? 'Defina um limite para a barra aparecer.'
                  : `Escondida até o gasto passar de ${pref.aPartirDe}% do limite (${usd((teto * pref.aPartirDe) / 100)} de ${usd(teto)}).`}
            </p>
          </>
        )}
      </div>

      <div className={estilos.vidaAjustes}>
        <label className={estilos.vidaLiga}>
          <input
            type="checkbox"
            checked={pref.ligada}
            onChange={(e) => mudar({ ligada: e.target.checked })}
            aria-describedby={`${id}-estado`}
          />
          Mostrar a barra de vida
        </label>

        <label className={estilos.vidaCampo}>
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
          />
        </label>

        <label className={estilos.vidaCampo}>
          <span>O limite vale</span>
          <Seletor
            variante="filtro"
            valor={pref.escopo}
            opcoes={[
              { valor: 'dia', rotulo: 'por dia' },
              { valor: 'periodo', rotulo: 'para o período mostrado' },
            ]}
            aoMudar={(v) => mudar({ escopo: v as EscopoDoLimite })}
          />
        </label>

        <label className={estilos.vidaCampo}>
          <span>Aparecer a partir de</span>
          <Seletor
            variante="filtro"
            valor={String(pref.aPartirDe)}
            opcoes={OPCOES_A_PARTIR_DE.map((o) => ({ valor: String(o), rotulo: o === 0 ? 'sempre' : `${o}% do limite` }))}
            aoMudar={(v) => mudar({ aPartirDe: Number(v) })}
          />
        </label>
      </div>
      <p className="s-legenda">Você escolhe se ela aparece, o limite e a partir de quando ela surge. Vale só neste navegador.</p>
    </Card>
  );
}
