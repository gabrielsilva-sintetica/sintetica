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
import { hash, type Especialista, type Planeta } from './galaxia';
import { acoesDaFrota, ancorasDaCidade, cidadeDaSecao, DURACAO_DA_IDA, DURACAO_DA_PARTIDA, lugaresNaObra, pontoDaSecao, raioDaObra, type AcaoNaSecao, type Gesto } from './acoes';
import { acoesDoGit, RASTRO_MS, rastrosNaGalaxia, textoDaPassagem } from './rastros';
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

/** A nave pela peça da fábrica no catálogo; o PecaNoSvg acha a pirâmide `pecas/<id>` (até 4096 px) e não borra. */
function NaveEmNiveis({ corpo, x, y, largura, parada, className }: { corpo: string; reserva?: IdDaPeca; x: number; y: number; largura: number; parada?: boolean; className?: string }) {
  // a peça está no catálogo (1/11): o PecaNoSvg acha a pirâmide pecas/<id> sozinho
  return <PecaNoSvg id={corpo as IdDaPeca} x={x} y={y} largura={largura} className={className} parada={parada} />;
}

/** A nave de cada um (a da fábrica e a reserva do catálogo): Distilla pela nave do gesto; gerente, worker e pessoa. */
function naveDe(ac: Pick<AcaoNaSecao, 'especialista' | 'camada' | 'gesto' | 'industria' | 'vm' | 'estacionada'>): { corpo: string; reserva: IdDaPeca } {
  // o bot de tarefa estacionado é a estação dele (a mesma peça que tinha em órbita)
  if (ac.estacionada) return { corpo: 'estacao', reserva: 'estacao' as IdDaPeca };
  if (ac.especialista === 'distilla') return { corpo: ac.gesto === 'pintar' ? 'nave-distilla-pintar' : 'nave-distilla-reconstruir', reserva: 'nave' as IdDaPeca };
  if (ac.camada === 'worker') return { corpo: 'nave-worker', reserva: 'worker' as IdDaPeca };
  if (ac.camada === 'agente') return { corpo: 'satelite', reserva: 'satelite' as IdDaPeca };
  // a VM (cloud_vm, Colab) é um módulo de racks; o Cursor Cloud, a fábrica orbital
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

/**
 * A doca da cidade: a clareira de pouso (âncora de pouso, onde a estação do bot fica) e o portão por onde os workers
 * entram (âncora do portão), em vetor, nas posições que o brief da cidade pede à máquina viva. Sob a nave; o traço é fixo
 * na tela (não engorda no zoom).
 */
function DocaDaCidade({ r, portao, cor, ligada }: { r: number; portao: { x: number; y: number }; cor: string; ligada: boolean }) {
  const marca = (g: number) => {
    const a = (g * Math.PI) / 180;
    return <line key={g} x1={Math.cos(a) * r * 0.82} y1={Math.sin(a) * r * 0.82} x2={Math.cos(a) * r * 1.08} y2={Math.sin(a) * r * 1.08} stroke={cor} strokeWidth={2} vectorEffect="non-scaling-stroke" />;
  };
  const p = r * 0.34;
  return (
    <g data-doca="" opacity={ligada ? 1 : 0.55}>
      <circle r={r * 1.18} fill="rgba(8, 6, 20, 0.55)" />
      <circle r={r} fill="none" stroke={cor} strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeDasharray="6 5" />
      {[0, 90, 180, 270].map(marca)}
      <g transform={`translate(${portao.x} ${portao.y})`} data-portao="">
        <circle r={p * 1.5} fill="rgba(8, 6, 20, 0.55)" />
        <rect x={-p * 1.05} y={-p * 0.28} width={p * 0.5} height={p * 0.56} fill="rgba(196, 181, 253, 0.55)" stroke={cor} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <rect x={p * 0.55} y={-p * 0.28} width={p * 0.5} height={p * 0.56} fill="rgba(196, 181, 253, 0.55)" stroke={cor} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <path d={`M ${-p * 0.8} ${-p * 0.28} Q 0 ${-p * 1.4} ${p * 0.8} ${-p * 0.28}`} fill="none" stroke={cor} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
        {ligada ? <circle r={p * 0.14} fill={cor} className={estilos.luz} /> : null}
      </g>
    </g>
  );
}

/** O tamanho do bot estacionado e de quem faz vai-e-volta dele, pela cidade onde moram (nunca maiores que a cidade). */
const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const tamanhoDoBotNaCidade = (cidade: number, raio: number) => limitar(cidade * 0.32, raio * 0.04, raio * 0.16);
const tamanhoDoWorkerNaCidade = (cidade: number, raio: number) => limitar(cidade * 0.1, raio * 0.012, raio * 0.06);

/** A resposta do planeta na seção: luz e anel de obra na cor do gesto. */
function RespostaDoPlaneta({ x, y, raio, gesto, fase, perto }: { x: number; y: number; raio: number; gesto: Gesto; fase: AcaoNaSecao['fase']; perto: boolean }) {
  const cor = COR_DO_GESTO[gesto];
  const r = raio * 0.22;
  return (
    <g transform={`translate(${x} ${y})`} className={fase === 'partindo' ? estilos.apagando : undefined}>
      <circle r={r} fill={cor} className={estilos.luz} style={{ ['--forca' as string]: fase === 'indo' ? 0.35 : 0.7 }} />
      {perto ? (
        <g className={estilos.giraLento}>
          {/* o anel de obra da fábrica (claro, recebe a cor do gesto por cima) */}
          <g className={estilos.anelDeObra}>
            <PecaNoSvg id={'acao-anel-de-obra' as IdDaPeca} x={-r * 0.7} y={-r * 0.7} largura={r * 1.4} parada />
            <circle r={r * 0.62} fill="none" stroke={cor} strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeDasharray="6 5" />
          </g>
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
        {/* andaime: a gaiola orbital da fábrica (pecas/andaime-orbital) em volta da obra, subindo e descendo com ela */}
        <g className={estilos.andaime}>
          <PecaNoSvg id={'andaime-orbital' as IdDaPeca} x={-lado * 0.75} y={-lado * 0.75} largura={lado * 1.5} parada />
        </g>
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
  cidade,
  portao = null,
  disco = false,
  refObra,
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
  /** a cidade onde a ação acontece (centro e diâmetro): a doca do bot estacionado e o vai-e-volta dos workers dele */
  cidade?: { x: number; y: number; tamanho: number };
  /** worker de bot estacionado: o portão da cidade, até onde ele vai e volta da doca */
  portao?: { x: number; y: number } | null;
  /** disco escuro sob a nave (sede e estações: a arte cheia por baixo) */
  disco?: boolean;
  /** o raio de referência dos efeitos da obra (raioDaObra): o gesto nunca passa da cidade; sem ele, o raio do planeta */
  refObra?: number;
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
  const estacionada = !!acao.estacionada;
  // o bot estacionado só trabalha (gesto e feixe) quando está ocupado; ligado e parado, descansa na doca
  const trabalha = agindo && (!estacionada || !!acao.trabalhando);
  const alvoNaObra = { x: obra.x - lugar.x, y: obra.y - lugar.y };
  // worker de bot estacionado: vai da doca ao portão e volta, levando e trazendo carga
  const vaivem = portao && acao.camada === 'worker' && agindo ? { dx: portao.x - lugar.x, dy: portao.y - lugar.y, inicio: `-${(hash(acao.slug) % 60) / 10}s` } : null;
  const ligada = acao.ligada !== false;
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
      data-estacionada={estacionada ? '' : undefined}
      tabIndex={0}
      aria-label={acao.passagem && acao.fase !== 'partindo' ? textoDaPassagem(acao.passagem, agora) : `${acao.nome}: ${acao.fase === 'partindo' ? 'terminou e está indo embora' : `${VERBO[acao.gesto]}${acao.secao ? ` em ${acao.secao}` : ''}`}`}
      {...cartao}
      onClick={abrirASecao}
    >
      {estacionada && cidade ? <DocaDaCidade r={ancorasDaCidade(cidade).pouso.r} portao={{ x: ancorasDaCidade(cidade).portao.x - lugar.x, y: ancorasDaCidade(cidade).portao.y - lugar.y }} cor={cor} ligada={ligada} /> : null}
      {/* a trilha da órbita até a obra, enquanto vai */}
      {acao.fase === 'indo' ? <line x1={porto.x - lugar.x} y1={porto.y - lugar.y} x2={0} y2={0} stroke={cor} strokeWidth={1.2} vectorEffect="non-scaling-stroke" className={estilos.trilha} /> : null}
      <g className={classeDaFase} style={estiloDaFase}>
        {/* o gesto na obra, de perto */}
        {trabalha && perto ? (
          <g transform={`translate(${alvoNaObra.x} ${alvoNaObra.y})`}>
            <g opacity={veu}>
              <GestoNaObra gesto={acao.gesto} raio={refObra ?? raio} cor={cor} />
            </g>
          </g>
        ) : null}
        {trabalha && perto && acao.camada !== 'worker' && !acao.especialista ? (
          <Feixe de={{ x: 0, y: tamanho * 0.3 }} ate={alvoNaObra} cor={cor} largura={raio * 0.008} />
        ) : null}
        {/* indústria pousada: sombra no chão e pernas; o guindaste do estaleiro gira, a fundição solta faíscas */}
        {pousa ? <ellipse cx={0} cy={tamanho * 0.42} rx={tamanho * 0.5} ry={tamanho * 0.16} className={estilos.sombra} /> : null}
        {pousa && agindo && perto ? (
          acao.industria === 'fundicao' ? (
            // o jorro de faíscas da fábrica (pecas/acao-faiscas-de-fundicao, alfa por luz), pulsando
            <g className={estilos.jorro}>
              <PecaNoSvg id={'acao-faiscas-de-fundicao' as IdDaPeca} x={-tamanho * 0.45} y={tamanho * 0.2} largura={tamanho * 0.9} parada />
            </g>
          ) : (
            // o guindaste do estaleiro (pecas/acao-guindaste-de-estaleiro: base à esquerda, braço para a direita), girando
            <g className={estilos.guindaste}>
              <PecaNoSvg id={'acao-guindaste-de-estaleiro' as IdDaPeca} x={-tamanho * 0.3} y={-tamanho * 0.45} largura={tamanho * 0.9} parada />
            </g>
          )
        ) : null}
        {/* worker: vai e volta entre a obra e quem o comanda, com a carga */}
        {acao.camada === 'worker' && agindo && carga && !vaivem ? (
          <g className={estilos.carga}>
            <animateMotion dur="3.2s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" path={`M 0 0 L ${carga.x - lugar.x} ${carga.y - lugar.y}`} />
            {perto ? <PecaNoSvg id={'carga' as IdDaPeca} x={-tamanho * 0.45} y={-tamanho * 0.45} largura={tamanho * 0.9} parada /> : <circle r={tamanho * 0.25} fill={cor} />}
          </g>
        ) : null}
        <g className={estilos.focavel} opacity={ligada ? 1 : 0.55}>
          {/* na sede e nas estações (arte cheia por baixo), um disco escuro com o anel do gesto separa a nave do fundo */}
          {disco ? <circle r={tamanho * 0.6} fill="rgba(6, 4, 16, 0.62)" stroke={cor} strokeWidth={1.6} vectorEffect="non-scaling-stroke" /> : null}
          {acao.especialista && ESTACAO_DO_ESPECIALISTA[acao.especialista] ? (
            <PecaNoSvg id={peca} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={!agindo} />
          ) : vaivem ? (
            <g data-vaivem="">
              {/* da doca ao portão e de volta: parada no portão (deixa a carga) e na doca (pega a próxima) */}
              <animateMotion dur="7s" begin={vaivem.inicio} repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1;0;0" keyTimes="0;0.4;0.55;0.95;1" path={`M 0 0 L ${vaivem.dx} ${vaivem.dy}`} />
              <NaveEmNiveis corpo={naveDe(acao).corpo} reserva={peca} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={!agindo} />
              <g transform={`translate(0 ${-tamanho * 0.62})`}>
                <animate attributeName="opacity" dur="7s" begin={vaivem.inicio} repeatCount="indefinite" values="1;1;0;0;1;1;0;0" keyTimes="0;0.38;0.42;0.58;0.62;0.93;0.97;1" />
                <PecaNoSvg id={'carga' as IdDaPeca} x={-tamanho * 0.3} y={-tamanho * 0.3} largura={tamanho * 0.6} parada />
              </g>
            </g>
          ) : (
            <NaveEmNiveis corpo={naveDe(acao).corpo} reserva={peca} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={!agindo} />
          )}
        </g>
        {/* o que o bot hospeda e não está agindo descansa em volta da doca, pequeno */}
        {estacionada && acao.hospedados?.length
          ? acao.hospedados.map((h, i, todos) => {
              const a = ((-90 + (360 / todos.length) * i) * Math.PI) / 180;
              const rr = tamanho * 0.8;
              const t = tamanho * 0.3;
              return (
                <g key={h.slug} data-hospedado={h.slug} opacity={ligada ? 1 : 0.55}>
                  <PecaNoSvg id={h.peca as IdDaPeca} x={Math.cos(a) * rr - t / 2} y={Math.sin(a) * rr - t / 2} largura={t} className={estilos.sprite} parada />
                </g>
              );
            })
          : null}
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
                        // até a obra
                        <g transform={`translate(${p.x} ${p.y}) rotate(${(Math.atan2(-p.y, -p.x) * 180) / Math.PI - 90})`} className={estilos.jorro}>
                          <PecaNoSvg id={'acao-feixe-de-pintura' as IdDaPeca} x={-raio * 0.07} y={0} largura={raio * 0.14} parada />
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
  posicoes?: ReadonlyMap<string, { x: number; y: number; tamanho?: number }>;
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
    if (l.acao.estacionada && !l.acao.trabalhando) continue; // bot parado na doca: a cidade não acende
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
          <RespostaDoPlaneta x={o.x} y={o.y} raio={raioDaObra(o.acao.secao, raio, posicoes)} gesto={o.acao.gesto} fase={o.acao.fase} perto={perto} />
        </g>
      ))}
      {lugares.map(({ acao, obra, lugar }) => {
        // a carga do worker vai até quem o comanda: o pai, se age na mesma obra; senão quem lidera a obra; senão o porto
        const doPai = lugares.find((o) => o.acao.slug === acao.pai && o.acao.fase === 'agindo');
        const lider = lugares.find((o) => o.acao.secao === acao.secao && o.acao.camada !== 'worker' && o.acao.fase === 'agindo');
        const d = Math.hypot(obra.x, obra.y) || 1;
        const carga = acao.camada === 'worker' ? (doPai?.lugar ?? lider?.lugar ?? { x: (obra.x / d) * raio * 1.2 || 0, y: obra.x || obra.y ? (obra.y / d) * raio * 1.2 : -raio * 1.2 }) : null;
        // a cidade onde a ação acontece: o bot estacionado desenha a doca nela; o worker dele faz vai-e-volta até o portão
        const cidade = cidadeDaSecao(acao.secao, raio, posicoes);
        const doBot = acao.camada === 'worker' && !!acao.pai && lugares.some((o) => o.acao.slug === acao.pai && o.acao.estacionada);
        const naCidade = acao.estacionada ? tamanhoDoBotNaCidade(cidade.tamanho, raio) : doBot ? tamanhoDoWorkerNaCidade(cidade.tamanho, raio) : undefined;
        return (
          <NaveAgindo
            key={acao.slug}
            acao={acao}
            obra={obra}
            lugar={lugar}
            raio={raio}
            perto={perto}
            agora={agora}
            carga={carga}
            tamanho={corpo ? tamanhoNoCorpo(acao) : naCidade}
            veu={veu}
            cidade={acao.estacionada ? cidade : undefined}
            portao={doBot ? ancorasDaCidade(cidade).portao : null}
            disco={corpo}
            refObra={corpo ? undefined : raioDaObra(acao.secao, raio, posicoes)}
          />
        );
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
