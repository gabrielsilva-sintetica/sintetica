// Medidor em anel (0 a 100%): o anel acende em gelo, vira âmbar de solda perto do limite e vermelho passando dele.
import React from 'react';
import estilos from './spider-pagina.module.css';

export function Medidor({ rotulo, valor, limite = 90, sufixo = '%', detalhe }: { rotulo: string; valor: number | null; limite?: number; sufixo?: string; detalhe?: string }) {
  const v = valor == null ? 0 : Math.max(0, Math.min(100, valor));
  const R = 34;
  const C = 2 * Math.PI * R;
  const tom = valor == null ? 'nd' : valor >= limite ? 'alto' : valor >= limite - 12 ? 'medio' : 'ok';
  return (
    <figure className={estilos.medidor} data-tom={tom}>
      <svg viewBox="0 0 84 84" role="img" aria-label={`${rotulo}: ${valor == null ? 'sem medida' : `${valor}${sufixo}`}`}>
        <circle cx="42" cy="42" r={R} className={estilos.medidorTrilho} />
        <circle cx="42" cy="42" r={R} className={estilos.medidorAnel} strokeDasharray={`${(C * v) / 100} ${C}`} transform="rotate(-90 42 42)" />
        <text x="42" y="47" textAnchor="middle" className={estilos.medidorValor}>
          {valor == null ? '—' : `${valor}${sufixo}`}
        </text>
      </svg>
      <figcaption>
        <strong>{rotulo}</strong>
        {detalhe ? <span>{detalhe}</span> : null}
      </figcaption>
    </figure>
  );
}
