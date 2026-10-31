// As seções reais de cada planeta como estruturas vivas no chão (galáxia viva, frente 2, 31/10). Gabriel: "quero tudo
// dentro do planeta, dentro da estrutura viva da narrativa, até as cidades ou prédios ou continentes... ALTO NÍVEL SEMPRE".
// O Admin, o App e WebApp e o Site do IOCUS; o Sistema de Parcerias da K2CON: cada um é uma região, uma cidade, um
// complexo de prédios ou uma obra, pelo tamanho real (secoesNoPlaneta em galaxia.ts; critério em POSICOES.md). Moram no
// chão da superfície (SuperficieDoPlaneta), giram com ele e recebem a mesma luz; só aparecem quando a superfície aparece.
// Sem texto fixo: nome, números e porquê no <title> (mouse) e na lista do painel do projeto focado.
// A arte de cada seção é um corpo da pirâmide (`secoes/<projeto>--<seção>`, docs/integracoes/niveis-de-detalhe.md), gerada
// pela fábrica a partir do próprio terreno do planeta; enquanto o manifesto não existe, vale o desenho abaixo: luzes de
// cidade vistas da órbita, na paleta das superfícies (basalto, teal #5eead4, lavanda #c084fc, multidões em luz quente).
import React, { useId } from 'react';
import { hash, type SecaoNoPlaneta } from './galaxia';
import { CorpoEmNiveis } from './lod/CorpoEmNiveis';
import estilos from './secoes.module.css';

const NOME_DO_TIPO: Record<string, string> = {
  admin: 'Admin',
  app: 'App',
  site: 'Site',
  api: 'API',
  portal: 'Portal',
  module: 'Módulo',
  agent: 'Agente',
  package: 'Pacote',
  infra: 'Infraestrutura',
};
const NOME_DA_ESCALA: Record<SecaoNoPlaneta['escala'], string> = { regiao: 'região', cidade: 'cidade', complexo: 'complexo', obra: 'obra' };

const dataBr = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('pt-BR') : null);

function tituloDaSecao(b: SecaoNoPlaneta): string {
  const s = b.s;
  return [
    `${s.nome} · ${NOME_DO_TIPO[s.tipo] ?? s.tipo} · ${NOME_DA_ESCALA[b.escala]}${b.ativo ? ' · agente trabalhando' : ''}`,
    s.resumo,
    s.origem === 'repo'
      ? `${s.pastas.join(' + ')} · ${s.commits ?? 0} commits · ${s.arquivos ?? 0} arquivos${dataBr(s.ultimoCommit) ? ` · último ${dataBr(s.ultimoCommit)}` : ''}`
      : null,
    b.agentes.length ? `Agentes aqui: ${b.agentes.join(', ')}` : null,
    `Por que aqui: ${b.porque}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Número de 0 a 1 estável por seção e índice: só escolhe o desenho das luzes (nunca posição de corpo; POSICOES.md). */
const sorteioDoDesenho = (chave: string, i: number) => (hash(`${chave}:${i}`) % 10007) / 10007;

/** Quantas luzes e quantas avenidas cada forma tem. */
const DESENHO = {
  regiao: { luzes: 260, avenidas: 6 },
  cidade: { luzes: 120, avenidas: 3 },
  complexo: { luzes: 36, avenidas: 1 },
  obra: { luzes: 8, avenidas: 0 },
} as const;

/** O contorno irregular do território (região e obra), em volta de um raio r. */
function contorno(chave: string, r: number, pontas = 14): string {
  const pts = Array.from({ length: pontas }, (_, i) => {
    const a = (i / pontas) * Math.PI * 2;
    const k = 0.78 + 0.22 * sorteioDoDesenho(`${chave}:borda`, i);
    return `${(Math.cos(a) * r * k).toFixed(3)},${(Math.sin(a) * r * k).toFixed(3)}`;
  });
  return `M${pts.join('L')}Z`;
}

/** O desenho próprio de uma seção (até a arte da pirâmide chegar), centrado em 0,0, de raio r. */
function DesenhoDaSecao({ b, r }: { b: SecaoNoPlaneta; r: number }) {
  const id = useId().replace(/:/g, '');
  const d = DESENHO[b.escala];
  const k = b.corpo;
  const acesa = b.s.estado === 'active' || b.ativo;
  const avenidas = Array.from({ length: d.avenidas }, (_, i) => (i / Math.max(d.avenidas, 1)) * Math.PI * 2 + sorteioDoDesenho(k, 900 + i) * 0.9);
  const luzes = Array.from({ length: d.luzes }, (_, i) => {
    const u = sorteioDoDesenho(k, i);
    const v = sorteioDoDesenho(k, 500 + i);
    // um terço das luzes corre pelas avenidas; o resto se adensa no centro (cidade vista da órbita)
    const naAvenida = avenidas.length > 0 && i % 5 < 2;
    const ang = naAvenida ? avenidas[i % avenidas.length]! + (v - 0.5) * 0.08 : v * Math.PI * 2;
    const dist = (naAvenida ? u : Math.pow(u, 1.6)) * r * 0.88;
    return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, t: r * (b.escala === 'regiao' ? 0.004 : 0.007) * (1 + 1.6 * sorteioDoDesenho(k, 1500 + i) ** 3), quente: i % 6 === 0 };
  });
  const predios =
    b.escala === 'complexo'
      ? Array.from({ length: 4 }, (_, i) => {
          const a = (i / 4) * Math.PI * 2 + sorteioDoDesenho(k, 2000 + i);
          return { x: Math.cos(a) * r * 0.36, y: Math.sin(a) * r * 0.36, w: r * (0.22 + 0.16 * sorteioDoDesenho(k, 2100 + i)), rot: (a * 180) / Math.PI };
        })
      : [];
  return (
    <g className={`${estilos.desenho} ${acesa ? estilos.acesa : estilos.apagada} ${b.escala === 'obra' ? estilos.obra : ''}`}>
      <defs>
        <radialGradient id={`brilho-${id}`}>
          <stop offset="0%" className={estilos.brilhoCentro} />
          <stop offset="55%" className={estilos.brilhoMeio} />
          <stop offset="100%" className={estilos.brilhoBorda} />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#brilho-${id})`} className={estilos.brilho} />
      {b.escala === 'regiao' || b.escala === 'obra' ? <path d={contorno(k, r)} className={estilos.territorio} /> : null}
      {b.escala === 'cidade' ? <circle r={r * 0.62} className={estilos.anelDaCidade} /> : null}
      {avenidas.map((a, i) => (
        <line key={`av${i}`} x1={0} y1={0} x2={Math.cos(a) * r * 0.9} y2={Math.sin(a) * r * 0.9} className={estilos.avenida} />
      ))}
      {predios.map((p, i) => (
        <rect key={`pr${i}`} x={p.x - p.w / 2} y={p.y - p.w / 2} width={p.w} height={p.w * 0.6} transform={`rotate(${p.rot.toFixed(1)} ${p.x.toFixed(3)} ${p.y.toFixed(3)})`} className={estilos.predio} />
      ))}
      {b.escala === 'obra' ? (
        <>
          <line x1={-r * 0.6} y1={0} x2={r * 0.6} y2={0} className={estilos.marco} />
          <line x1={0} y1={-r * 0.6} x2={0} y2={r * 0.6} className={estilos.marco} />
        </>
      ) : null}
      <g className={estilos.luzes}>
        {luzes.map((l, i) => (
          <circle key={i} cx={l.x} cy={l.y} r={l.t} className={l.quente ? estilos.luzQuente : estilos.luz} />
        ))}
      </g>
    </g>
  );
}

/** As seções no chão do planeta. Vai dentro do grupo da superfície que gira (SuperficieDoPlaneta). */
export function EstacoesDoPlaneta({ secoes, chave }: { secoes: SecaoNoPlaneta[]; chave: string }) {
  if (!secoes.length) return null;
  return (
    <g className={estilos.secoes} data-secoes={chave}>
      {secoes.map((b) => {
        const r = b.tamanho / 2;
        return (
          <g
            key={b.corpo}
            transform={`translate(${b.x.toFixed(3)} ${b.y.toFixed(3)})`}
            className={`${estilos.secao} ${b.ativo ? estilos.ativa : ''}`}
            data-corpo={b.corpo}
            data-secao={b.s.slug}
            data-escala={b.escala}
            pointerEvents="visiblePainted"
          >
            <title>{tituloDaSecao(b)}</title>
            <circle r={r} className={estilos.alvo} />
            <CorpoEmNiveis corpo={b.corpo} x={-r} y={-r} largura={r * 2} desdeZero limita={false}>
              <DesenhoDaSecao b={b} r={r} />
            </CorpoEmNiveis>
          </g>
        );
      })}
    </g>
  );
}
