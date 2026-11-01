'use client';

// Agentes agindo sobre o planeta (galáxia viva, frente 3, 31/10). Quem tem execução aberta sai da órbita e vai até a seção
// onde trabalha (indo), faz o gesto da execução ali (agindo) e, quando o run acaba, vai embora (partindo). Cada camada
// tem um jeito reconhecível (POSICOES.md, "Agentes agindo"):
// - especialista (Distilla na VPS): a estação dele estaciona sobre a obra e as naves dele giram em volta pintando;
// - gerente (cruzador): para sobre a obra e trabalha com feixes;
// - worker (drone): vai e volta entre a obra e quem o comanda, levando e trazendo carga;
// - indústria (estaleiro, fundição): pousa na obra, trabalha (guindaste ou faíscas) e decola;
// e o planeta responde: luz e anel de obra na seção, pela cor do gesto (repensar, reconstruir, pintar).
// De longe só a luz, a nave e a trilha; de perto (planeta enchendo a tela) entram andaime, feixes, tinta e carga.
// Sem texto fixo; quem é e o que faz vai no cartão de quem é (mouse, toque, foco: CartaoDoCorpo) e no aria-label.
// Além da frota, o Git (rastros.ts): o chat que commitou na seção há menos de 20 min trabalha nela agora (Distilla nas
// telas, drone do Claude Code no resto); quem já foi deixa rastro, a nave apagada perto da obra que some com a idade, e
// o foco nela diz quem foi, há quanto tempo e o que mudou (resumo, telas, arquivos, branch).
import React, { useContext, useEffect, useRef, useState } from 'react';
import { cartaoDaPassagem, useEventosDoCartao } from './CartaoDoCorpo';
import { useCliqueQueAbreASecao } from './EstacoesDoPlaneta';
import { NivelDeDetalheContexto, PecaNoSvg } from '../../../components/pecas/PecaVisual';
import type { IdDaPeca } from '../../../components/pecas/catalogo';
import type { Frota } from './frota-api';
import type { Especialista, Planeta } from './galaxia';
import { acoesDaFrota, DURACAO_DA_IDA, DURACAO_DA_PARTIDA, lugaresNaObra, pontoDaSecao, type AcaoNaSecao, type Gesto } from './acoes';
import { acoesDoGit, RASTRO_MS, rastrosNaGalaxia, textoDaPassagem } from './rastros';
import { CorpoEmNiveis } from './lod/CorpoEmNiveis';
import { POUSO_DE } from './SuperficieDoPlaneta';
import estilos from './acoes.module.css';

/** Cor da luz e dos feixes de cada gesto (tons da marca: violeta pensa, âmbar constrói, rosa pinta). */
export const COR_DO_GESTO: Record<Gesto, string> = { repensar: '#a5b4fc', reconstruir: '#fdba74', pintar: '#f0abfc' };
export const VERBO: Record<Gesto, string> = { repensar: 'repensando', reconstruir: 'reconstruindo', pintar: 'pintando' };

/** A estação de cada especialista (quando a peça existe); o resto vai de cruzador. */
const ESTACAO_DO_ESPECIALISTA: Record<string, IdDaPeca> = {
  distilla: 'estacao-aprendizado-frontend' as IdDaPeca,
  spider: 'estacao-spider' as IdDaPeca,
};
/** Diâmetro na tela (px) a partir do qual a sede e as estações mostram o gesto de perto (andaime, feixes, guindaste). */
const PERTO_NO_CORPO = 240;
/** Diâmetro na tela (px) em que a luz e o gesto começam a sumir, e em que chegam ao mínimo (zoom máximo). */
const VEU_DE = 3000;
const VEU_ATE = 9000;
/** Quantas naves do especialista giram em volta da obra (medida de desenho, a mesma sempre). */
const NAVES_DO_ESPECIALISTA = 3;
/** De quanto em quanto tempo o estado acorda sozinho: o Git vira rastro depois de 20 min e o rastro apaga com a idade. */
const ENVELHECE_A_CADA = 60_000;

/**
 * A nave pelo corpo da fábrica de peças (`pecas/<corpo>` no índice do bucket galaxia-lod): entra sem deploy quando a
 * fábrica publica; até lá, a peça do catálogo (`reserva`).
 */
function NaveEmNiveis({ corpo, reserva, x, y, largura, parada, className }: { corpo: string; reserva: IdDaPeca; x: number; y: number; largura: number; parada?: boolean; className?: string }) {
  return (
    <CorpoEmNiveis corpo={`pecas/${corpo}`} x={x} y={y} largura={largura} limita={false} desdeZero className={className}>
      <PecaNoSvg id={reserva} x={x} y={y} largura={largura} className={className} parada={parada} />
    </CorpoEmNiveis>
  );
}

/** A nave de cada um (a da fábrica e a reserva do catálogo): Distilla pela nave do gesto; gerente, worker e pessoa. */
function naveDe(ac: Pick<AcaoNaSecao, 'especialista' | 'camada' | 'gesto' | 'industria' | 'vm'>): { corpo: string; reserva: IdDaPeca } {
  if (ac.especialista === 'distilla') return { corpo: ac.gesto === 'pintar' ? 'nave-distilla-pintar' : 'nave-distilla-reconstruir', reserva: 'nave' as IdDaPeca };
  if (ac.camada === 'worker') return { corpo: 'nave-worker', reserva: 'worker' as IdDaPeca };
  if (ac.camada === 'agente') return { corpo: 'satelite', reserva: 'satelite' as IdDaPeca };
  // a VM (cloud_vm) é um módulo próprio; Cursor Cloud e Colab, a indústria orbital (reserva: estaleiro ou fundição)
  if (ac.camada === 'fabrica') return { corpo: ac.vm ? 'vm-modulo' : 'industria-orbital', reserva: (ac.industria ?? 'estaleiro') as IdDaPeca };
  return { corpo: 'nave-gerente', reserva: 'cruzador' as IdDaPeca };
}

/**
 * O estado das ações ao vivo: recalcula quando a frota muda e acorda sozinho na próxima troca de fase (fim da ida, fim da
 * partida). O relógio só decide quando a animação termina; quem entra e quem sai é sempre a execução real.
 */
export function useAcoesDaFrota(frota: Frota | null): Map<string, AcaoNaSecao> {
  const ref = useRef<Map<string, AcaoNaSecao>>(new Map());
  const proxima = useRef<number | null>(null);
  const [acoes, setAcoes] = useState<Map<string, AcaoNaSecao>>(() => new Map());

  useEffect(() => {
    const passo = () => {
      const agora = Date.now();
      const novo = acoesDaFrota(frota, ref.current, agora);
      // o Git: quem commitou na seção há pouco trabalha nela agora; quem já foi deixa rastro (rastros.ts)
      const passagens = frota?.rastros ?? [];
      for (const ac of acoesDoGit(passagens, agora, ref.current, DURACAO_DA_IDA)) novo.set(ac.slug, ac);
      for (const ac of rastrosNaGalaxia(passagens, agora)) if (!novo.has(ac.slug)) novo.set(ac.slug, ac);
      ref.current = novo;
      setAcoes(novo);
      // a próxima troca de fase: fim de uma ida ou de uma partida
      let espera = Infinity;
      for (const ac of novo.values()) {
        if (ac.fase === 'indo') espera = Math.min(espera, ac.desde + DURACAO_DA_IDA - agora);
        if (ac.fase === 'partindo') espera = Math.min(espera, ac.desde + DURACAO_DA_PARTIDA - agora);
        if (ac.passagem) espera = Math.min(espera, ENVELHECE_A_CADA);
      }
      if (proxima.current) window.clearTimeout(proxima.current);
      proxima.current = Number.isFinite(espera) ? window.setTimeout(passo, Math.max(50, espera + 20)) : null;
    };
    passo();
    return () => {
      if (proxima.current) window.clearTimeout(proxima.current);
    };
  }, [frota]);

  return acoes;
}

const tempo = (ms: number) => `${Math.round(ms)}ms`;
/** Atraso negativo: a animação continua de onde estaria, mesmo que o componente monte no meio dela. */
const atrasoDe = (desde: number, agora: number) => tempo(-Math.max(0, agora - desde));

/** A resposta do planeta na seção: luz e anel de obra na cor do gesto. */
function RespostaDoPlaneta({ x, y, raio, gesto, fase, perto }: { x: number; y: number; raio: number; gesto: Gesto; fase: AcaoNaSecao['fase']; perto: boolean }) {
  const cor = COR_DO_GESTO[gesto];
  const r = raio * 0.22;
  return (
    <g transform={`translate(${x} ${y})`} className={fase === 'partindo' ? estilos.apagando : undefined}>
      <circle r={r} fill={cor} className={estilos.luz} style={{ ['--forca' as string]: fase === 'indo' ? 0.35 : 0.7 }} />
      {perto ? (
        <g className={estilos.giraLento}>
          {/* o anel de obra da fábrica (pecas/acao-anel-de-obra, alfa por luz), o vetor enquanto ele não existe */}
          <CorpoEmNiveis corpo="pecas/acao-anel-de-obra" x={-r * 0.7} y={-r * 0.7} largura={r * 1.4} limita={false} desdeZero className={estilos.anelDeObra}>
            <circle r={r * 0.62} fill="none" stroke={cor} strokeWidth={r * 0.035} strokeDasharray={`${r * 0.12} ${r * 0.08}`} className={estilos.anelDeObra} />
          </CorpoEmNiveis>
        </g>
      ) : null}
    </g>
  );
}

/** O gesto, de perto: repensar = varredura; reconstruir = andaime subindo e blocos; pintar = feixes e manchas de tinta. */
function GestoNaObra({ gesto, raio, cor }: { gesto: Gesto; raio: number; cor: string }) {
  const r = raio * 0.13;
  if (gesto === 'repensar') {
    return (
      <g>
        <g className={estilos.gira}>
          <circle r={r} fill="none" stroke={cor} strokeWidth={r * 0.04} strokeDasharray={`${r * 0.5} ${r * 0.25}`} />
        </g>
        <g className={estilos.giraAoContrario}>
          <circle r={r * 0.7} fill="none" stroke={cor} strokeWidth={r * 0.03} strokeDasharray={`${r * 0.2} ${r * 0.2}`} />
          <path d={`M 0 0 L ${r} ${-r * 0.25} A ${r} ${r} 0 0 1 ${r} ${r * 0.25} Z`} fill={cor} className={estilos.varredura} />
        </g>
      </g>
    );
  }
  if (gesto === 'reconstruir') {
    const lado = r * 1.6;
    const passos = [0, 1, 2, 3];
    return (
      <g>
        {/* andaime: a gaiola orbital da fábrica (pecas/andaime-orbital) em volta da obra; enquanto ela não existe, montantes
            e travessas que sobem e descem */}
        <CorpoEmNiveis corpo="pecas/andaime-orbital" x={-lado * 0.75} y={-lado * 0.75} largura={lado * 1.5} limita={false} desdeZero>
        <g className={estilos.andaime} transform={`translate(${-lado / 2} ${lado / 2})`}>
          {passos.map((i) => (
            <line key={`m${i}`} x1={(lado / 3) * i} y1={0} x2={(lado / 3) * i} y2={-lado} stroke={cor} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          ))}
          {passos.map((i) => (
            <line key={`t${i}`} x1={0} y1={(-lado / 3) * i} x2={lado} y2={(-lado / 3) * i} stroke={cor} strokeWidth={1.5} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={0} y1={0} x2={lado} y2={-lado} stroke={cor} strokeWidth={1.2} strokeOpacity={0.5} vectorEffect="non-scaling-stroke" />
        </g>
        </CorpoEmNiveis>
        {/* blocos assentados um a um */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={`b${i}`}
            x={-lado / 2 + (i % 3) * (lado / 3) + r * 0.05}
            y={lado / 2 - (Math.floor(i / 3) + 1) * (lado / 3) + r * 0.05}
            width={lado / 3 - r * 0.1}
            height={lado / 3 - r * 0.1}
            fill={cor}
            className={estilos.bloco}
            style={{ animationDelay: `${i * 0.5}s` }}
          />
        ))}
      </g>
    );
  }
  // pintar: manchas de tinta acendendo em volta da obra
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (-90 + i * 72) * (Math.PI / 180);
        return <circle key={i} cx={Math.cos(a) * r * 0.75} cy={Math.sin(a) * r * 0.75} r={r * 0.32} fill={cor} className={estilos.tinta} style={{ animationDelay: `${i * 0.6}s` }} />;
      })}
    </g>
  );
}

/** Um feixe da nave até a obra (traço correndo no sentido do trabalho). */
function Feixe({ de, ate, cor, largura }: { de: { x: number; y: number }; ate: { x: number; y: number }; cor: string; largura: number }) {
  return <line x1={de.x} y1={de.y} x2={ate.x} y2={ate.y} stroke={cor} strokeWidth={largura} strokeDasharray={`${largura * 3} ${largura * 2}`} className={estilos.feixe} style={{ ['--passo' as string]: -largura * 5 }} />;
}

/** No planeta, a nave é proporcional a ele (o chão enche a tela de perto). */
const tamanhoNoPlaneta = (acao: AcaoNaSecao, raio: number) =>
  raio * (acao.camada === 'worker' ? 0.08 : acao.camada === 'fabrica' ? 0.15 : acao.especialista ? 0.2 : 0.13);
/** Na sede e nas estações (corpo sem chão), a nave tem o tamanho que tem na órbita (galaxia.ts, luasDe), para ser lida. */
const tamanhoNoCorpo = (acao: AcaoNaSecao) =>
  acao.especialista ? 32 : acao.camada === 'fabrica' ? 28 : acao.camada === 'gerente' ? 26 : acao.camada === 'worker' ? 20 : 22;

function NaveAgindo({
  acao,
  obra,
  lugar,
  raio,
  perto,
  agora,
  carga,
  tamanho: tamanhoDado,
  veu = 1,
}: {
  acao: AcaoNaSecao;
  obra: { x: number; y: number };
  lugar: { x: number; y: number };
  raio: number;
  perto: boolean;
  agora: number;
  /** worker: o ponto de quem o comanda (gerente na mesma obra, ou o porto na borda), para onde a carga vai e de onde volta */
  carga: { x: number; y: number } | null;
  /** tamanho da nave em unidades do corpo (a sede e as estações usam o da órbita); sem ele, proporcional ao planeta */
  tamanho?: number;
  /** quanto do gesto (andaime, tinta, blocos) aparece: some aos poucos no zoom máximo, para não cobrir a arte */
  veu?: number;
}) {
  const cor = COR_DO_GESTO[acao.gesto];
  const tamanho = tamanhoDado ?? tamanhoNoPlaneta(acao, raio);
  // de onde vem e para onde vai: a borda do planeta na direção da obra (o alto, se a obra é o centro)
  const dist = Math.hypot(lugar.x, lugar.y);
  const dir = dist > 0.001 ? { x: lugar.x / dist, y: lugar.y / dist } : { x: 0, y: -1 };
  const porto = { x: dir.x * raio * 1.45, y: dir.y * raio * 1.45 };
  const pousa = acao.camada === 'fabrica';
  const classeDaFase =
    acao.fase === 'indo' ? (pousa ? estilos.pouso : estilos.ida) : acao.fase === 'partindo' ? (pousa ? estilos.decolagem : estilos.partida) : undefined;
  const estiloDaFase = {
    ['--dx' as string]: porto.x - lugar.x,
    ['--dy' as string]: porto.y - lugar.y,
    ['--alto' as string]: -raio * 0.35,
    animationDuration: tempo(acao.fase === 'partindo' ? DURACAO_DA_PARTIDA : DURACAO_DA_IDA),
    animationDelay: atrasoDe(acao.desde, agora),
  } as React.CSSProperties;
  const peca: IdDaPeca =
    (acao.especialista && ESTACAO_DO_ESPECIALISTA[acao.especialista]) ||
    ((acao.camada === 'worker' ? 'worker' : acao.camada === 'fabrica' ? (acao.industria ?? 'estaleiro') : acao.camada === 'agente' ? 'satelite' : 'cruzador') as IdDaPeca);
  const agindo = acao.fase === 'agindo';
  const alvoNaObra = { x: obra.x - lugar.x, y: obra.y - lugar.y };
  // o chat que commita direto (rastro do Git) não está na frota: o cartão vem montado da passagem
  const cartao = useEventosDoCartao(
    `acao:${acao.slug}`,
    acao.passagem && acao.fase !== 'partindo' ? cartaoDaPassagem(acao.passagem, true, acao.secao ?? acao.projeto) : undefined,
  );
  // de longe o clique é do planeta (aproxima); de perto, a nave em cima da seção abre a seção
  const abrirASecao = useCliqueQueAbreASecao(acao.projeto, perto ? acao.secao : null);

  return (
    <g
      transform={`translate(${lugar.x} ${lugar.y})`}
      data-acao={acao.slug}
      data-fase={acao.fase}
      data-gesto={acao.gesto}
      data-camada={acao.camada}
      tabIndex={0}
      aria-label={acao.passagem && acao.fase !== 'partindo' ? textoDaPassagem(acao.passagem, agora) : `${acao.nome}: ${acao.fase === 'partindo' ? 'terminou e está indo embora' : `${VERBO[acao.gesto]}${acao.secao ? ` em ${acao.secao}` : ''}`}`}
      {...cartao}
      onClick={abrirASecao}
    >
      {/* a trilha da órbita até a obra, enquanto vai */}
      {acao.fase === 'indo' ? <line x1={porto.x - lugar.x} y1={porto.y - lugar.y} x2={0} y2={0} stroke={cor} strokeWidth={1.2} vectorEffect="non-scaling-stroke" className={estilos.trilha} /> : null}
      <g className={classeDaFase} style={estiloDaFase}>
        {/* o gesto na obra, de perto */}
        {agindo && perto ? (
          <g transform={`translate(${alvoNaObra.x} ${alvoNaObra.y})`}>
            <g opacity={veu}>
              <GestoNaObra gesto={acao.gesto} raio={raio} cor={cor} />
            </g>
          </g>
        ) : null}
        {agindo && perto && acao.camada !== 'worker' && !acao.especialista ? (
          <Feixe de={{ x: 0, y: tamanho * 0.3 }} ate={alvoNaObra} cor={cor} largura={raio * 0.008} />
        ) : null}
        {/* indústria pousada: sombra no chão e pernas; o guindaste do estaleiro gira, a fundição solta faíscas */}
        {pousa ? <ellipse cx={0} cy={tamanho * 0.42} rx={tamanho * 0.5} ry={tamanho * 0.16} className={estilos.sombra} /> : null}
        {pousa && agindo && perto ? (
          acao.industria === 'fundicao' ? (
            // o jorro de faíscas da fábrica (pecas/acao-faiscas-de-fundicao), pulsando; sem ela, as faíscas em vetor
            <g className={estilos.jorro}>
              <CorpoEmNiveis corpo="pecas/acao-faiscas-de-fundicao" x={-tamanho * 0.45} y={tamanho * 0.2} largura={tamanho * 0.9} limita={false} desdeZero>
                {[0, 1, 2, 3].map((i) => (
                  <circle key={i} cx={(i - 1.5) * tamanho * 0.22} cy={tamanho * 0.48} r={tamanho * 0.05} fill={cor} className={estilos.faisca} style={{ animationDelay: `${i * 0.25}s` }} />
                ))}
              </CorpoEmNiveis>
            </g>
          ) : (
            <g className={estilos.guindaste}>
              <line x1={0} y1={0} x2={tamanho * 0.85} y2={0} stroke={cor} strokeWidth={tamanho * 0.04} />
              <line x1={tamanho * 0.85} y1={0} x2={tamanho * 0.85} y2={tamanho * 0.35} stroke={cor} strokeWidth={tamanho * 0.025} />
            </g>
          )
        ) : null}
        {/* worker: vai e volta entre a obra e quem o comanda, com a carga */}
        {acao.camada === 'worker' && agindo && carga ? (
          <g className={estilos.carga}>
            <animateMotion dur="3.2s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" path={`M 0 0 L ${carga.x - lugar.x} ${carga.y - lugar.y}`} />
            {perto ? <PecaNoSvg id={'carga' as IdDaPeca} x={-tamanho * 0.45} y={-tamanho * 0.45} largura={tamanho * 0.9} parada /> : <circle r={tamanho * 0.25} fill={cor} />}
          </g>
        ) : null}
        <g className={estilos.focavel}>
          {/* na sede e nas estações (arte cheia por baixo), um disco escuro com o anel do gesto separa a nave do fundo */}
          {tamanhoDado ? <circle r={tamanho * 0.6} fill="rgba(6, 4, 16, 0.62)" stroke={cor} strokeWidth={1.6} vectorEffect="non-scaling-stroke" /> : null}
          {acao.especialista && ESTACAO_DO_ESPECIALISTA[acao.especialista] ? (
            <PecaNoSvg id={peca} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={!agindo} />
          ) : (
            <NaveEmNiveis corpo={naveDe(acao).corpo} reserva={peca} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={!agindo} />
          )}
        </g>
        {/* as naves do especialista giram em volta da obra, cada uma com o feixe dela */}
        {acao.especialista && agindo ? (
          <g transform={`translate(${alvoNaObra.x} ${alvoNaObra.y})`}>
            <g className={estilos.giraNaves}>
              {Array.from({ length: NAVES_DO_ESPECIALISTA }, (_, i) => {
                const a = ((-90 + (360 / NAVES_DO_ESPECIALISTA) * i) * Math.PI) / 180;
                const p = { x: Math.cos(a) * raio * 0.17, y: Math.sin(a) * raio * 0.17 };
                const t = raio * 0.05;
                return (
                  <g key={i}>
                    {perto ? (
                      acao.gesto === 'pintar' ? (
                        // o feixe de pintura da fábrica (pecas/acao-feixe-de-pintura: bico em cima, névoa embaixo), da nave
                        // até a obra; sem ele, o feixe tracejado
                        <g transform={`translate(${p.x} ${p.y}) rotate(${(Math.atan2(-p.y, -p.x) * 180) / Math.PI - 90})`} className={estilos.jorro}>
                          <CorpoEmNiveis corpo="pecas/acao-feixe-de-pintura" x={-raio * 0.07} y={0} largura={raio * 0.14} limita={false} desdeZero>
                            <Feixe de={{ x: 0, y: 0 }} ate={{ x: 0, y: raio * 0.13 }} cor={cor} largura={raio * 0.014} />
                          </CorpoEmNiveis>
                        </g>
                      ) : (
                        <Feixe de={p} ate={{ x: p.x * 0.25, y: p.y * 0.25 }} cor={cor} largura={raio * 0.014} />
                      )
                    ) : null}
                    <NaveEmNiveis {...naveDe(acao)} x={p.x - t / 2} y={p.y - t / 2} largura={t} parada />
                  </g>
                );
              })}
            </g>
          </g>
        ) : null}
      </g>
    </g>
  );
}

/**
 * Quem esteve na seção (fase `rastro`): o chão guarda a pegada na cor do último gesto, mais forte quanto mais nova; de
 * perto, a nave de cada um fica apagada em volta da obra, com a trilha de saída, e o foco nela diz quem foi, há quanto
 * tempo e o que mudou. Tudo apaga com a idade até RASTRO_MS.
 */
/** Um rastro com o cartão de quem foi (CartaoDoCorpo) no mouse, no toque e no foco; o aria-label diz o mesmo. */
function RastroComCartao({
  r,
  secao,
  agora,
  className,
  style,
  children,
}: {
  r: AcaoNaSecao;
  secao: string;
  agora: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const cartao = useEventosDoCartao(`rastro:${r.slug}`, r.passagem ? cartaoDaPassagem(r.passagem, false, secao || r.projeto) : undefined);
  const abrirASecao = useCliqueQueAbreASecao(r.projeto, r.secao);
  return (
    <g
      className={className}
      style={style}
      data-rastro={r.slug}
      data-gesto={r.gesto}
      tabIndex={0}
      aria-label={r.passagem ? textoDaPassagem(r.passagem, agora) : r.nome}
      {...cartao}
      onClick={abrirASecao}
    >
      {children}
    </g>
  );
}

function RastrosNaSecao({
  rastros,
  raio,
  posicoes,
  perto,
  agora,
}: {
  rastros: AcaoNaSecao[];
  raio: number;
  posicoes?: ReadonlyMap<string, { x: number; y: number }>;
  perto: boolean;
  agora: number;
}) {
  if (!rastros.length) return null;
  const porSecao = new Map<string, AcaoNaSecao[]>();
  for (const r of rastros) porSecao.set(r.secao ?? '', [...(porSecao.get(r.secao ?? '') ?? []), r]);
  const forca = (r: AcaoNaSecao) => Math.max(0, 1 - (agora - r.desde) / RASTRO_MS);
  return (
    <>
      {[...porSecao.entries()].map(([secao, lista]) => {
        const obra = pontoDaSecao(secao || null, raio, posicoes);
        const ordem = [...lista].sort((a, b) => b.desde - a.desde);
        const t = raio * 0.06;
        return (
          <g key={`rastro-${secao}`} transform={`translate(${obra.x} ${obra.y})`} data-rastros={ordem.length}>
            <circle r={raio * 0.2} fill={COR_DO_GESTO[ordem[0].gesto]} className={estilos.pegada} style={{ opacity: 0.05 + 0.15 * forca(ordem[0]) }} />
            {perto
              ? ordem.map((r, i) => {
                  // abaixo da obra, num leque: o mais novo no meio, os mais velhos para as pontas
                  const ang = ((90 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 34) * Math.PI) / 180;
                  const p = { x: Math.cos(ang) * raio * 0.27, y: Math.sin(ang) * raio * 0.27 };
                  const cor = COR_DO_GESTO[r.gesto];
                  return (
                    <RastroComCartao key={r.slug} r={r} secao={secao} agora={agora} className={estilos.rastro} style={{ opacity: 0.3 + 0.6 * forca(r) }}>
                      <path
                        d={`M 0 0 Q ${p.x * 0.2 + p.y * 0.3} ${p.y * 0.2 - p.x * 0.3} ${p.x} ${p.y}`}
                        fill="none"
                        stroke={cor}
                        strokeWidth={1}
                        strokeDasharray="3 4"
                        vectorEffect="non-scaling-stroke"
                        className={estilos.trilhaDoRastro}
                      />
                      <circle cx={p.x} cy={p.y} r={t * 0.75} fill={cor} className={estilos.halo} />
                      <NaveEmNiveis {...naveDe(r)} x={p.x - t / 2} y={p.y - t / 2} largura={t} className={estilos.sprite} parada />
                    </RastroComCartao>
                  );
                })
              : null}
          </g>
        );
      })}
    </>
  );
}

/**
 * As ações sobre um planeta (coordenadas do planeta: centro 0,0). `posicoes` = onde ficam as seções do planeta (frente
 * projetos-dos-planetas); sem elas, um ponto estável pelo nome da seção.
 */
export function AcaoNaSecao({
  acoes,
  raio,
  posicoes,
  corpo = false,
}: {
  acoes: AcaoNaSecao[];
  raio: number;
  posicoes?: ReadonlyMap<string, { x: number; y: number }>;
  /** sede ou estação (sem chão): as naves ficam no tamanho da órbita e a obra se abre em volta delas */
  corpo?: boolean;
}) {
  const nivel = useContext(NivelDeDetalheContexto);
  if (!acoes.length) return null;
  // de perto: o planeta enchendo a tela (limiar do pouso); a sede e as estações nunca enchem, então bem antes
  const perto = raio * 2 * nivel.pxPorUnidade >= (corpo ? PERTO_NO_CORPO : POUSO_DE);
  // no zoom máximo a luz, a tinta e o andaime (desenhados para a média distância) virariam um véu sobre a arte: de 3000 px
  // de diâmetro em diante eles somem aos poucos, até 15%, e ficam as naves e as peças da fábrica
  const veu = Math.max(0.15, Math.min(1, 1 - (raio * 2 * nivel.pxPorUnidade - VEU_DE) / (VEU_ATE - VEU_DE)));
  const agora = Date.now();
  const rastros = acoes.filter((a) => a.fase === 'rastro');
  const lugares = lugaresNaObra(acoes.filter((a) => a.fase !== 'rastro'), raio, posicoes, corpo ? 28 : undefined);
  // uma resposta por obra (seção), no gesto de quem age nela: o primeiro da ordem manda (especialista e gerente antes)
  const obras = new Map<string, { x: number; y: number; acao: AcaoNaSecao }>();
  for (const l of lugares) {
    const k = l.acao.secao ?? '';
    if (!obras.has(k)) obras.set(k, { ...l.obra, acao: l.acao });
  }
  return (
    <g className={estilos.acoes} pointerEvents="none" data-acoes={acoes.length}>
      <g opacity={veu}>
        <RastrosNaSecao rastros={rastros} raio={raio} posicoes={posicoes} perto={perto} agora={agora} />
      </g>
      {[...obras.entries()].map(([k, o]) => (
        <g key={`obra-${k}`} opacity={veu}>
          <RespostaDoPlaneta x={o.x} y={o.y} raio={raio} gesto={o.acao.gesto} fase={o.acao.fase} perto={perto} />
        </g>
      ))}
      {lugares.map(({ acao, obra, lugar }) => {
        // a carga do worker vai até quem o comanda: o pai, se age na mesma obra; senão quem lidera a obra; senão o porto
        const doPai = lugares.find((o) => o.acao.slug === acao.pai && o.acao.fase === 'agindo');
        const lider = lugares.find((o) => o.acao.secao === acao.secao && o.acao.camada !== 'worker' && o.acao.fase === 'agindo');
        const d = Math.hypot(obra.x, obra.y) || 1;
        const carga = acao.camada === 'worker' ? (doPai?.lugar ?? lider?.lugar ?? { x: (obra.x / d) * raio * 1.2 || 0, y: obra.x || obra.y ? (obra.y / d) * raio * 1.2 : -raio * 1.2 }) : null;
        return <NaveAgindo key={acao.slug} acao={acao} obra={obra} lugar={lugar} raio={raio} perto={perto} agora={agora} carga={carga} tamanho={corpo ? tamanhoNoCorpo(acao) : undefined} veu={veu} />;
      })}
    </g>
  );
}

/**
 * A rota do especialista até o planeta onde a execução dele age (coordenadas do mundo): o fio sai da estação dele (Distilla,
 * Spider) e uma nave dele corre por ele enquanto a execução está aberta; some quando ela acaba. Só com execução real.
 */
export function RotasDosEspecialistas({
  acoes,
  especialistas,
  planetas,
}: {
  acoes: ReadonlyMap<string, AcaoNaSecao>;
  especialistas: Especialista[];
  planetas: Planeta[];
}) {
  const rotas = new Map<string, { de: Especialista; para: Planeta; gesto: Gesto; partindo: boolean }>();
  for (const ac of acoes.values()) {
    if (!ac.especialista || ac.fase === 'rastro') continue;
    const de = especialistas.find((e) => e.slug === ac.especialista);
    const para = planetas.find((p) => p.chave === ac.projeto);
    const k = `${ac.especialista}>${ac.projeto}`;
    if (de && para && !rotas.has(k)) rotas.set(k, { de, para, gesto: ac.gesto, partindo: ac.fase === 'partindo' });
  }
  if (!rotas.size) return null;
  return (
    <g className={estilos.acoes} pointerEvents="none">
      {[...rotas.entries()].map(([k, r]) => {
        const caminho = `M ${r.de.x} ${r.de.y} L ${r.para.x} ${r.para.y}`;
        const cor = COR_DO_GESTO[r.gesto];
        return (
          <g key={k} className={r.partindo ? estilos.apagando : undefined} data-rota-do-especialista={k}>
            <path d={caminho} fill="none" stroke={cor} strokeWidth={1.4} vectorEffect="non-scaling-stroke" className={estilos.rotaDoEspecialista} />
            {!r.partindo ? (
              <g>
                <animateMotion dur="5s" repeatCount="indefinite" path={caminho} rotate="auto" />
                <PecaNoSvg id={'nave' as IdDaPeca} x={-5} y={-5} largura={10} parada />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}
