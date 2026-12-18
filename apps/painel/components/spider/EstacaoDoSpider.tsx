// A estação do Spider na galáxia (cinturão dos Especialistas) e os fios da teia que saem dela até todos os corpos.
// Com a peça `estacao-spider` no catálogo (GPT, upscaling no Gemini Pro, loop do Grok) usa a peça; sem ela, o desenho
// vetorial do Spider (o mesmo do logo). Clique abre o Spider no mapa (/spider); passar o mouse toca o servo do Spider e, na galáxia, abre o cartão do painel
// (cartaoDaEstacaoDoSpider, em AranhasDaGalaxia.tsx); sem cartão, fica o <title> nativo.
import React, { useId } from 'react';
import { PECAS, type IdDaPeca } from '../pecas/catalogo';
import { PecaNoSvg } from '../pecas/PecaVisual';
import { CorpoDoSpider } from './SpiderLogo';
import type { EstadoDoSpider } from './spider-api';
import estilos from './spider.module.css';

export const TEM_PECA_DO_SPIDER = 'estacao-spider' in PECAS;

export function EstacaoDoSpider({
  x,
  y,
  tamanho,
  nome,
  narrativa,
  estado,
  apagado,
  aoAbrir,
  aoSobrevoar,
  aoSair,
  cartao,
}: {
  x: number;
  y: number;
  tamanho: number;
  nome: string;
  narrativa: string | null;
  estado: EstadoDoSpider;
  apagado: boolean;
  aoAbrir: () => void;
  aoSobrevoar: () => void;
  aoSair: () => void;
  /** os eventos do cartão do painel (CartaoDoCorpo); com eles, sai o <title> nativo */
  cartao?: {
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
    onFocus: (e: React.FocusEvent<Element>) => void;
    onBlur: () => void;
  };
}) {
  const prefixo = useId().replace(/[:]/g, '');
  const r = tamanho / 2;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={`${estilos.estacao} ${apagado ? estilos.apagada : ''}`}
      data-estado={estado}
      role="button"
      tabIndex={0}
      aria-label={`${nome}: ${narrativa ?? 'especialista'}. Abrir a teia`}
      onClick={aoAbrir}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          aoAbrir();
        }
      }}
      onMouseEnter={aoSobrevoar}
      onMouseMove={cartao?.onMouseMove}
      onMouseLeave={() => {
        aoSair();
        cartao?.onMouseLeave();
      }}
      onFocus={(e) => {
        aoSobrevoar();
        cartao?.onFocus(e);
      }}
      onBlur={() => {
        aoSair();
        cartao?.onBlur();
      }}
    >
      {cartao ? null : <title>{`${nome}${narrativa ? ` · ${narrativa}` : ''}`}</title>}
      <circle r={r + 7} className={estilos.halo} />
      <circle r={r + 15} className={estilos.haloFino} />
      <circle r={r + 12} fill="transparent" className={estilos.areaDeToque} />
      {TEM_PECA_DO_SPIDER ? (
        <PecaNoSvg id={'estacao-spider' as IdDaPeca} x={-r} y={-r} largura={tamanho} className={estilos.pecaDaEstacao} parada={estado === 'dormindo'} />
      ) : (
        <g className={estilos.logo} data-estado={estado} transform={`translate(${-r} ${-r}) scale(${tamanho / 200})`}>
          <CorpoDoSpider prefixo={prefixo} />
        </g>
      )}
      <text y={r} className={estilos.nome}>
        {nome}
      </text>
    </g>
  );
}

export interface AlvoDoFio {
  id: string;
  x: number;
  y: number;
  /** algum agente deste corpo está preso: o fio acende em vermelho */
  preso: boolean;
}

/** Os fios do Spider até cada corpo: fino e frio, com um pulso de luz que corre quando a teia está viva. */
export function FiosDaTeia({ de, alvos, estado }: { de: { x: number; y: number }; alvos: AlvoDoFio[]; estado: EstadoDoSpider }) {
  return (
    <g className={estilos.fios} data-estado={estado} aria-hidden="true">
      {alvos.map((a, i) => {
        const mx = (de.x + a.x) / 2 + (a.y - de.y) * 0.07;
        const my = (de.y + a.y) / 2 - (a.x - de.x) * 0.07;
        return (
          <path
            key={a.id}
            d={`M${de.x} ${de.y} Q${mx} ${my} ${a.x} ${a.y}`}
            className={estilos.fio}
            data-preso={a.preso || undefined}
            style={{ '--atraso': `${(i % 9) * -0.7}s` } as React.CSSProperties}
          />
        );
      })}
    </g>
  );
}
