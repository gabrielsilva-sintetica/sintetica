// O cinturão de asteroides: enfeite do anel de fora, onde ficam os clientes ainda sem agente. Não é dado (as posições do
// POSICOES.md são dos planetas): as pedras ficam num lugar fixo tirado do número da pedra (nada sorteado), longe de qualquer
// corpo, e derivam devagar. As 9 peças vêm da folha do Gemini Pro tratada por scripts/pecas/asteroides.py (alfa de verdade).
import React, { useContext } from 'react';
import { imagemParaOTamanho, NivelDeDetalheContexto } from '../../../components/pecas/PecaVisual';
import { hash, type Geometria } from './galaxia';
import { DECODIFICAR_NA_HORA } from '../../../components/pecas/decodificar';
import estilos from './galaxia.module.css';

export interface PedraDoCinturao {
  id: number;
  x: number;
  y: number;
  /** lado em unidades do desenho */
  lado: number;
  /** qual das 9 peças (1 a 9) */
  peca: number;
  /** giro inicial, em graus */
  giro: number;
  /** segundos por volta (bem lenta) */
  volta: number;
}

const GRAU = Math.PI / 180;
const unidade = (chave: string) => (hash(chave) % 10000) / 10000;

/** As pedras do cinturão: espalhadas ao longo da elipse com variação de raio e de tamanho, sem cair em cima de nenhum corpo. */
export function pedrasDoCinturao(geo: Geometria, evitar: { x: number; y: number; raio: number }[], quantas = geo.formato === 'retrato' ? 48 : 90): PedraDoCinturao[] {
  const pedras: PedraDoCinturao[] = [];
  for (let k = 0; k < quantas; k++) {
    const ang = ((k + unidade(`ang${k}`) * 0.8) / quantas) * 360 * GRAU;
    const fora = (unidade(`raio${k}`) - 0.5) * 2;
    const rx = geo.cinturao.rx + fora * 34 * geo.espaco;
    const ry = geo.cinturao.ry + fora * 34 * geo.espaco * (geo.cinturao.ry / geo.cinturao.rx);
    const t = unidade(`lado${k}`);
    const lado = 14 + t * t * 40;
    const x = geo.cx + rx * Math.cos(ang);
    const y = geo.cy + ry * Math.sin(ang);
    if (evitar.some((e) => Math.hypot(e.x - x, e.y - y) < e.raio + lado / 2)) continue;
    pedras.push({ id: k, x, y, lado, peca: (hash(`peca${k}`) % 9) + 1, giro: unidade(`giro${k}`) * 360, volta: 240 + unidade(`volta${k}`) * 360 });
  }
  return pedras;
}

export const CinturaoDeAsteroides = React.memo(function CinturaoDeAsteroides({ pedras }: { pedras: PedraDoCinturao[] }) {
  const { pxPorUnidade } = useContext(NivelDeDetalheContexto);
  return (
    <g className={estilos.asteroides} aria-hidden="true">
      {pedras.map((p) => (
        <g key={p.id} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.giro.toFixed(0)})`}>
          <image {...DECODIFICAR_NA_HORA}
            href={imagemParaOTamanho(`/painel/galaxia/asteroide-${p.peca}.webp`, p.lado * pxPorUnidade)}
            x={-p.lado / 2}
            y={-p.lado / 2}
            width={p.lado}
            height={p.lado}
            preserveAspectRatio="xMidYMid meet"
            className={estilos.asteroide}
            style={{ animationDuration: `${p.volta.toFixed(0)}s` }}
          />
        </g>
      ))}
    </g>
  );
});
