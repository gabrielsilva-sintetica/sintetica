// O Spider desenhado em código (vetor, nítido em qualquer tamanho; de 16 px a hero) e animado por estado:
// tecendo (pernas respiram, fio pulsa), consertando (pernas rápidas e faíscas âmbar na ponta do fio), alerta (pernas da
// frente erguidas e núcleo vermelho), dormindo (apagado). É a mesma aranha do logo em agentes/spider/identidade, o
// "ícone legível em 16-32 px" da identidade; a peça gerada (GPT, com upscaling no Gemini Pro) é a da estação e do hero.
import React, { useId } from 'react';
import type { EstadoDoSpider } from './spider-api';
import estilos from './spider.module.css';

const PERNAS = [
  { d: 'M100 92 L124 66 L150 34 L178 52', j: [[124, 66, 3.4], [150, 34, 3]] },
  { d: 'M100 92 L130 80 L162 52 L192 78', j: [[130, 80, 3.4], [162, 52, 3]] },
  { d: 'M100 92 L130 98 L164 86 L196 118', j: [[130, 98, 3.4], [164, 86, 3]] },
  { d: 'M100 92 L124 114 L154 126 L174 162', j: [[124, 114, 3.4], [154, 126, 3]] },
] as const;

/** O desenho em si (defs, pernas, abdômen, tórax), sem o <svg> de fora: serve ao logo e à teia (o <g> de fora leva o data-estado). */
export function CorpoDoSpider({ prefixo }: { prefixo: string }) {
  const g = (n: string) => `${n}-${prefixo}`;
  return (
    <>
      <defs>
        <linearGradient id={g('aco')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e3e9f2" />
          <stop offset="0.45" stopColor="#9aa8bb" />
          <stop offset="1" stopColor="#4b5565" />
        </linearGradient>
        <linearGradient id={g('perna')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#cdd6e3" />
          <stop offset="1" stopColor="#6b7789" />
        </linearGradient>
        <radialGradient id={g('nucleo')}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#eaf3ff" />
          <stop offset="1" stopColor="#aeb9ca" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g('fio')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eaf3ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#eaf3ff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g className={estilos.fioDeLuz}>
        <rect x="99" y="162" width="2" height="38" fill={`url(#${g('fio')})`} />
        <circle cx="100" cy="166" r="2.6" fill="#eaf3ff" />
      </g>
      <g className={estilos.solda} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} className={estilos.faisca} style={{ '--i': i } as React.CSSProperties} cx="100" cy="188" r="1.8" />
        ))}
      </g>

      <g id={g('pernas')} fill="none" stroke={`url(#${g('perna')})`} strokeLinecap="round" strokeLinejoin="round">
        {PERNAS.map((p, i) => (
          <g key={i} className={estilos.perna} style={{ '--i': i } as React.CSSProperties}>
            <path d={p.d} strokeWidth="3.4" />
            {p.j.map(([cx, cy, r]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#2a303a" stroke="#cdd6e3" strokeWidth="1" />
            ))}
          </g>
        ))}
      </g>
      <use href={`#${g('pernas')}`} transform="translate(200 0) scale(-1 1)" />

      <polygon points="100,100 118,112 122,132 112,156 100,164 88,156 78,132 82,112" fill={`url(#${g('aco')})`} stroke="#eaf3ff" strokeOpacity="0.55" strokeWidth="1.2" />
      <path d="M100 104 L100 162 M86 118 L114 118 M82 136 L118 136 M89 150 L111 150" stroke="#2a303a" strokeOpacity="0.55" strokeWidth="1" fill="none" />
      <circle className={estilos.nucleoLuz} cx="100" cy="134" r="13" fill={`url(#${g('nucleo')})`} />
      <circle className={estilos.nucleo} cx="100" cy="134" r="4.6" />

      <polygon points="100,76 113,83 113,98 100,105 87,98 87,83" fill={`url(#${g('aco')})`} stroke="#eaf3ff" strokeOpacity="0.65" strokeWidth="1.2" />
      <g className={estilos.lentes} fill="#eaf3ff">
        <circle cx="94" cy="86" r="3.4" />
        <circle cx="106" cy="86" r="3.4" />
        <circle cx="90.5" cy="81.5" r="1.5" />
        <circle cx="109.5" cy="81.5" r="1.5" />
        <circle cx="97" cy="80" r="1.3" />
        <circle cx="103" cy="80" r="1.3" />
      </g>
      <path d="M96 100 L92 112 M104 100 L108 112" stroke="#cdd6e3" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </>
  );
}

export function SpiderLogo({
  tamanho = 64,
  estado = 'tecendo',
  titulo = 'Spider: aranha mecânica com fio de luz',
  className,
}: {
  tamanho?: number;
  estado?: EstadoDoSpider;
  titulo?: string;
  className?: string;
}) {
  const id = useId().replace(/[:]/g, '');
  return (
    <svg
      viewBox="0 0 200 200"
      width={tamanho}
      height={tamanho}
      role="img"
      aria-label={titulo}
      className={`${estilos.logo} ${className ?? ''}`}
      data-estado={estado}
    >
      <title>{titulo}</title>
      <CorpoDoSpider prefixo={id} />
    </svg>
  );
}
