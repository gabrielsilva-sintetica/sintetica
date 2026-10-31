// As seções reais de cada planeta como bases na superfície (galáxia viva, frente 2, 31/10): o Admin, o App e WebApp e o
// Site dentro do IOCUS; o Sistema de Parcerias dentro da K2CON. Os dados vêm da varredura dos repositórios
// (scripts/galaxia/varrer_secoes.py → painel.project_sections) e a posição de `secoesNoPlaneta` (galaxia.ts; critério em
// POSICOES.md). Aparecem quando o planeta passa de SECOES_DE pixels na tela; sem texto fixo: o nome, os números e o porquê
// vão no <title> (mouse e foco). A arte de cada seção sai da fábrica de peças (corpo `secoes/<projeto>--<seção>` do contrato
// docs/integracoes/niveis-de-detalhe.md); enquanto o manifesto não existe, o desenho é este, por tipo de seção.
import React, { useContext } from 'react';
import { NivelDeDetalheContexto } from '../../../components/pecas/PecaVisual';
import type { Planeta, SecaoNoPlaneta } from './galaxia';
import estilos from './secoes.module.css';

/** Diâmetro do planeta na tela (px) em que as bases começam a aparecer, e em que estão inteiras. */
export const SECOES_DE = 140;
export const SECOES_ATE = 220;
export const opacidadeDasSecoes = (diametro: number) => Math.min(1, Math.max(0, (diametro - SECOES_DE) / (SECOES_ATE - SECOES_DE)));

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

const dataBr = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('pt-BR') : null);

function tituloDaSecao(b: SecaoNoPlaneta): string {
  const s = b.s;
  const linhas = [
    `${s.nome} · ${NOME_DO_TIPO[s.tipo] ?? s.tipo}${b.ativo ? ' · agente trabalhando' : ''}`,
    s.resumo,
    s.origem === 'repo'
      ? `${s.pastas.join(' + ')} · ${s.commits ?? 0} commits · ${s.arquivos ?? 0} arquivos${dataBr(s.ultimoCommit) ? ` · último ${dataBr(s.ultimoCommit)}` : ''}`
      : null,
    b.agentes.length ? `Agentes aqui: ${b.agentes.join(', ')}` : null,
    `Por que aqui: ${b.porque}`,
  ];
  return linhas.filter(Boolean).join('\n');
}

/** O desenho da base, por tipo (antena no agente, cúpula larga no admin, torre na API...), em unidades do diâmetro 1. */
function Base({ b }: { b: SecaoNoPlaneta }) {
  const r = b.tamanho / 2;
  const t = b.s.tipo;
  return (
    <g className={`${estilos.base} ${estilos[`tipo_${t}`] ?? ''}`}>
      <ellipse cx={r * 0.12} cy={r * 0.18} rx={r * 1.05} ry={r * 0.9} className={estilos.sombra} />
      <circle r={r} className={estilos.plataforma} />
      <circle r={r * 0.78} className={estilos.anel} />
      {t === 'api' || t === 'infra' ? (
        <rect x={-r * 0.22} y={-r * 0.62} width={r * 0.44} height={r * 1.24} rx={r * 0.08} className={estilos.cupula} />
      ) : t === 'agent' ? (
        <>
          <circle r={r * 0.34} className={estilos.cupula} />
          <line x1={0} y1={0} x2={r * 0.5} y2={-r * 0.6} className={estilos.antena} />
          <circle cx={r * 0.5} cy={-r * 0.6} r={r * 0.1} className={estilos.luz} />
        </>
      ) : t === 'site' || t === 'portal' ? (
        <>
          <circle r={r * 0.5} className={estilos.cupula} />
          <circle r={r * 0.22} className={estilos.luz} />
        </>
      ) : t === 'app' ? (
        <>
          <rect x={-r * 0.32} y={-r * 0.5} width={r * 0.64} height={r * 1} rx={r * 0.16} className={estilos.cupula} />
          <circle cy={r * 0.32} r={r * 0.08} className={estilos.luz} />
        </>
      ) : (
        <>
          <ellipse rx={r * 0.6} ry={r * 0.42} className={estilos.cupula} />
          <circle r={r * 0.14} className={estilos.luz} />
        </>
      )}
    </g>
  );
}

export function EstacoesDoPlaneta({ p }: { p: Planeta }) {
  const nivel = useContext(NivelDeDetalheContexto);
  const secoes = p.secoes ?? [];
  const opacidade = opacidadeDasSecoes(p.tamanho * nivel.pxPorUnidade);
  if (!secoes.length || opacidade <= 0) return null;
  return (
    <g className={estilos.secoes} opacity={opacidade} data-secoes={p.chave}>
      {secoes.map((b) => (
        <g
          key={b.corpo}
          transform={`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})`}
          className={`${estilos.secao} ${b.lado === 'noite' ? estilos.noite : ''} ${b.ativo ? estilos.ativa : ''}`}
          data-corpo={b.corpo}
          data-secao={b.s.slug}
          tabIndex={0}
          aria-label={`${b.s.nome}, seção de ${p.nome}`}
        >
          <title>{tituloDaSecao(b)}</title>
          {b.ativo ? <circle r={b.tamanho * 0.85} className={estilos.pulso} /> : null}
          <Base b={b} />
        </g>
      ))}
    </g>
  );
}
