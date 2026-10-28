'use client';

// Roteamento com ramos: da estrela sai um ramo até a ferramenta escolhida; as outras ficam em órbita discreta.

import { useMovimentoReduzido } from './movimento';
import { VegaEstilos } from './estilos';
import { FERRAMENTAS, NOME_DA_FERRAMENTA, type Ferramenta } from './tipos';

const LARGURA = 360;
const ALTURA = 230;
const CX = LARGURA / 2;
const CY = 112;
const RX = 140;
const RY = 78;
const RAIO_DO_NO = 15;

export function posicaoDoNo(indice: number, total: number): { x: number; y: number } {
  const angulo = -Math.PI / 2 + (indice * 2 * Math.PI) / total;
  return { x: CX + RX * Math.cos(angulo), y: CY + RY * Math.sin(angulo) };
}

export function VegaRouting({
  ferramenta,
  ferramentas = FERRAMENTAS,
  rotulo,
}: {
  ferramenta: Ferramenta | null;
  ferramentas?: readonly Ferramenta[];
  rotulo?: string;
}) {
  const reduzido = useMovimentoReduzido();
  const indiceAtivo = ferramenta ? ferramentas.indexOf(ferramenta) : -1;
  const alvo = indiceAtivo >= 0 ? posicaoDoNo(indiceAtivo, ferramentas.length) : null;
  let fimDoRamo: { x: number; y: number } | null = null;
  if (alvo) {
    const dx = alvo.x - CX;
    const dy = alvo.y - CY;
    const d = Math.hypot(dx, dy);
    fimDoRamo = { x: alvo.x - (dx / d) * (RAIO_DO_NO + 4), y: alvo.y - (dy / d) * (RAIO_DO_NO + 4) };
  }
  const descricao =
    rotulo ?? (ferramenta ? `Vega roteando para ${NOME_DA_FERRAMENTA[ferramenta]}` : 'Vega com as ferramentas em órbita');
  return (
    <>
      <VegaEstilos />
      <svg
        className="vega-ramos"
        data-reduzido={reduzido ? '' : undefined}
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        role="img"
        aria-label={descricao}
        focusable="false"
      >
        <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="var(--vega-cor)" strokeOpacity={0.18} />
        {fimDoRamo ? (
          <line key={ferramenta ?? 'nenhuma'} className="vg-ramo" x1={CX} y1={CY} x2={fimDoRamo.x} y2={fimDoRamo.y} />
        ) : null}
        <g transform={`translate(${CX} ${CY})`} fill="var(--vega-cor)">
          {[0, 60, 120].map((grau) => (
            <rect key={grau} x={-21} y={-3} width={42} height={6} rx={3} transform={`rotate(${grau})`} />
          ))}
        </g>
        {ferramentas.map((f, i) => {
          const { x, y } = posicaoDoNo(i, ferramentas.length);
          const abaixo = y >= CY - 1;
          return (
            <g key={f} className={i === indiceAtivo ? 'vg-ativo' : undefined}>
              <circle className="vg-no" cx={x} cy={y} r={RAIO_DO_NO} />
              <text x={x} y={abaixo ? y + RAIO_DO_NO + 14 : y - RAIO_DO_NO - 7} textAnchor="middle">
                {NOME_DA_FERRAMENTA[f]}
              </text>
            </g>
          );
        })}
      </svg>
    </>
  );
}
