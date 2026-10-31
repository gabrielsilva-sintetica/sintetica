'use client';

// O mapa da operação: o caminho de um pedido pela estrutura de verdade, do Painel ao Vega, à fila no banco, ao Diretor na
// máquina do Grok e aos Gerentes, Indústrias e Workers, com a resposta voltando ao Vega e os Especialistas ligados direto
// ao Sol. A arte é a da galáxia (catálogo de peças); os números e a animação vêm de contagens reais (`mapa.ts`): sem
// dado a ligação fica parada. As curvas são medidas no navegador a partir dos cartões, então o desenho acompanha qualquer
// largura; no celular os cartões empilham, ligados por uma ponte com o nome da ligação.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { peca } from '../../components/pecas/catalogo';
import { imagemParaOTamanho, useMovimentoReduzidoDoNavegador, useTelaDeToque } from '../../components/pecas/PecaVisual';
import { COR_DA_CAMADA } from '../../lib/camadas';
import { montarMapa, type EntradaDoMapa, type IdDoNo, type InfraDoMapa, type LigacaoDoMapa, type NoDoMapa, type PontoDoNo } from './mapa';
import m from './mapa.module.css';

const COR_DOS_NOS: Record<IdDoNo, string> = {
  voce: '#e9d5ff',
  sol: COR_DA_CAMADA.sol,
  fila: '#7dd3fc',
  diretor: COR_DA_CAMADA.diretor,
  gerente: COR_DA_CAMADA.gerente,
  fabrica: COR_DA_CAMADA.fabrica,
  worker: COR_DA_CAMADA.worker,
  agente: COR_DA_CAMADA.agente,
};

const ROTULO_DO_ESTADO = { trabalhando: 'trabalhando', aguardando: 'aguardando', offline: 'offline', erro: 'com erro' } as const;

// ------------------------------------------------------------------ arte
function VideoQueSePausa({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    }, { threshold: 0.05 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);
  // eslint-disable-next-line jsx-a11y/media-has-caption
  return <video ref={ref} src={src} poster={poster} autoPlay muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}

function Arte({ no }: { no: NoDoMapa }) {
  const p = peca(no.peca);
  const reduzido = useMovimentoReduzidoDoNavegador();
  const toque = useTelaDeToque();
  const tamanho = no.destaque ? 108 : 70;
  const comLoop = no.destaque && !!p.loop && !reduzido && (!toque || no.id === 'sol');
  return (
    <span className={m.arte} data-destaque={no.destaque} aria-hidden="true">
      {comLoop && p.loop ? <VideoQueSePausa src={p.loop} poster={p.imagem} /> : <img src={imagemParaOTamanho(p.imagem, tamanho * 2)} alt="" width={tamanho} height={tamanho} loading="lazy" decoding="async" />}
    </span>
  );
}

// ------------------------------------------------------------------ cartão de cada ponto da estrutura
function Pontos({ pontos, cor }: { pontos: PontoDoNo[]; cor: string }) {
  if (pontos.length === 0) return null;
  const mostrados = pontos.slice(0, 24);
  return (
    <ul className={m.pontos} style={{ ['--cor' as string]: cor }} aria-label={`${pontos.length} agente${pontos.length === 1 ? '' : 's'}`}>
      {mostrados.map((p) => (
        <li key={p.slug} data-estado={p.estado} title={`${p.nome} · ${ROTULO_DO_ESTADO[p.estado]}`} />
      ))}
      {pontos.length > mostrados.length ? <li className={m.pontosMais}>+{pontos.length - mostrados.length}</li> : null}
    </ul>
  );
}

function Cartao({
  no,
  entrada,
  ativo,
  relacionado,
  registrar,
  aoAtivar,
  aoSair,
  aoFixar,
}: {
  no: NoDoMapa;
  entrada: string | null;
  ativo: boolean;
  relacionado: boolean;
  registrar: (id: IdDoNo, el: HTMLElement | null) => void;
  aoAtivar: (id: IdDoNo) => void;
  aoSair: () => void;
  aoFixar: (id: IdDoNo) => void;
}) {
  const cor = COR_DOS_NOS[no.id];
  const camadaDaFrota = no.contagem === undefined;
  const parteBusy = no.online > 0 ? (no.trabalhando / no.online) * 100 : 0;
  return (
    <article
      ref={(el) => registrar(no.id, el)}
      className={m.no}
      data-no={no.id}
      data-destaque={no.destaque}
      data-ativo={ativo}
      data-relacionado={relacionado}
      style={{ ['--cor' as string]: cor }}
      tabIndex={0}
      aria-label={`${no.titulo}: ${no.agora}`}
      title={no.onde}
      onMouseEnter={() => aoAtivar(no.id)}
      onMouseLeave={aoSair}
      onFocus={() => aoAtivar(no.id)}
      onBlur={aoSair}
      onClick={() => aoFixar(no.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          aoFixar(no.id);
        }
      }}
    >
      {entrada ? <span className={m.ponte}>{entrada}</span> : null}
      <Arte no={no} />
      <div className={m.corpo}>
        <span className={m.onde}>{no.onde}</span>
        <h3 className={m.titulo}>{no.titulo}</h3>
        {no.contagem ? (
          <p className={m.contagem} data-alerta={no.contagem.alerta ?? false}>
            <strong>{no.contagem.valor}</strong>
            <span>{no.contagem.sufixo}</span>
          </p>
        ) : (
          <p className={m.contagem}>
            <strong>{no.online}</strong>
            <span>/{no.total} online</span>
            {no.trabalhando > 0 ? <em>{no.trabalhando} trabalhando</em> : null}
            {no.erro > 0 ? <em data-alerta="true">{no.erro} com erro</em> : null}
          </p>
        )}
        {!camadaDaFrota ? null : (
          <span className={m.barra} aria-hidden="true">
            <span style={{ width: `${parteBusy}%` }} />
          </span>
        )}
        <Pontos pontos={no.pontos} cor={cor} />
        <dl className={m.metricas}>
          {no.metricas.map((x) => (
            <div key={x.rotulo} data-alerta={x.alerta ?? false}>
              <dt>{x.rotulo}</dt>
              <dd>{x.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

// ------------------------------------------------------------------ ligações medidas a partir dos cartões
interface Rota {
  id: string;
  d: string;
  mx: number;
  my: number;
  x1: number;
  x2: number;
}

interface Geometria {
  largura: number;
  altura: number;
  rotas: Rota[];
}

function curvaS(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(40, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function medirRotas(cont: HTMLElement, nos: Partial<Record<IdDoNo, HTMLElement | null>>, ligacoes: LigacaoDoMapa[]): Geometria {
  const c = cont.getBoundingClientRect();
  const caixa = (id: IdDoNo) => {
    const el = nos[id];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { l: r.left - c.left, r: r.right - c.left, t: r.top - c.top, b: r.bottom - c.top, cx: (r.left + r.right) / 2 - c.left, cy: (r.top + r.bottom) / 2 - c.top };
  };
  const medidor = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const rotas: Rota[] = [];
  for (const l of ligacoes) {
    const a = caixa(l.de);
    const b = caixa(l.para);
    if (!a || !b) continue;
    let d: string;
    let x1 = a.r;
    let x2 = b.l;
    if (l.tipo === 'volta') {
      // do topo do Diretor ao topo do Sol, por cima da fila
      x1 = a.cx;
      x2 = b.cx;
      const h = 54 + Math.abs(x1 - x2) * 0.06;
      d = `M ${x1} ${a.t} C ${x1} ${a.t - h}, ${x2} ${b.t - h}, ${x2} ${b.t}`;
    } else if (l.tipo === 'direta') {
      // de baixo do Sol até o Especialista, por baixo da fila e do Diretor
      x1 = a.cx;
      x2 = b.l;
      const y1 = a.b;
      d = `M ${x1} ${y1} C ${x1} ${y1 + (b.cy - y1) * 0.95}, ${x2 - Math.max(120, (x2 - x1) * 0.4)} ${b.cy}, ${x2} ${b.cy}`;
    } else {
      d = curvaS(x1, a.cy, x2, b.cy);
    }
    medidor.setAttribute('d', d);
    const meio = medidor.getPointAtLength(medidor.getTotalLength() / 2);
    rotas.push({ id: l.id, d, mx: meio.x, my: meio.y, x1, x2 });
  }
  return { largura: c.width, altura: c.height, rotas };
}

function Ligacoes({ geo, ligacoes, ativo, reduzido }: { geo: Geometria; ligacoes: LigacaoDoMapa[]; ativo: IdDoNo | null; reduzido: boolean }) {
  return (
    <svg className={m.ligacoes} width={geo.largura} height={geo.altura} viewBox={`0 0 ${geo.largura} ${geo.altura}`} aria-hidden="true">
      <defs>
        {geo.rotas.map((r) => {
          const l = ligacoes.find((x) => x.id === r.id)!;
          return (
            <linearGradient key={r.id} id={`grad-${r.id}`} gradientUnits="userSpaceOnUse" x1={r.x1} y1="0" x2={r.x2} y2="0">
              <stop offset="0" stopColor={COR_DOS_NOS[l.de]} />
              <stop offset="1" stopColor={COR_DOS_NOS[l.para]} />
            </linearGradient>
          );
        })}
        <filter id="brilho-da-ligacao" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {geo.rotas.map((r) => {
        const l = ligacoes.find((x) => x.id === r.id)!;
        const quente = ativo !== null && (l.de === ativo || l.para === ativo);
        const apagada = ativo !== null && !quente;
        const duracao = Math.max(2.2, 4.6 - l.particulas * 0.45);
        return (
          <g key={r.id} data-tipo={l.tipo} data-quente={quente} data-apagada={apagada} data-alerta={l.alerta} data-viva={l.particulas > 0}>
            <path d={r.d} className={m.fio} stroke={`url(#grad-${r.id})`} filter="url(#brilho-da-ligacao)" />
            <path d={r.d} className={m.fio} stroke={`url(#grad-${r.id})`} data-corpo="true" />
            {l.particulas > 0 && !reduzido ? <path d={r.d} className={m.fluxo} /> : null}
            {!reduzido
              ? Array.from({ length: l.particulas }, (_, i) => (
                  <circle key={i} r={l.tipo === 'volta' ? 2.6 : 3.4} className={m.particula} fill={l.alerta ? '#fb923c' : '#fff'}>
                    <animateMotion dur={`${duracao}s`} begin={`-${((i / l.particulas) * duracao).toFixed(2)}s`} repeatCount="indefinite" path={r.d} />
                  </circle>
                ))
              : null}
          </g>
        );
      })}
    </svg>
  );
}

function Rotulos({ geo, ligacoes, ativo }: { geo: Geometria; ligacoes: LigacaoDoMapa[]; ativo: IdDoNo | null }) {
  return (
    <>
      {geo.rotas.map((r) => {
        const l = ligacoes.find((x) => x.id === r.id)!;
        const quente = ativo !== null && (l.de === ativo || l.para === ativo);
        return (
          <span key={r.id} className={m.rotulo} data-tipo={l.tipo} data-quente={quente} data-alerta={l.alerta} style={{ left: r.mx, top: r.my }}>
            {l.rotulo}
          </span>
        );
      })}
    </>
  );
}

// ------------------------------------------------------------------ infraestrutura viva
const ROTULO_INFRA: Record<InfraDoMapa['estado'], string> = { ok: 'ok', atencao: 'atenção', parado: 'parado', sem: 'sem dado' };

function Infra({ infra }: { infra: InfraDoMapa[] }) {
  return (
    <ul className={m.infra} aria-label="Infraestrutura">
      {infra.map((i) => (
        <li key={i.id} data-estado={i.estado} title={ROTULO_INFRA[i.estado]}>
          <span className={m.infraPonto} aria-hidden="true" />
          <span className={m.infraTexto}>
            <span>{i.rotulo}</span>
            <strong>{i.valor}</strong>
            <em>{i.nota}</em>
          </span>
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------------ faixa com quem está no ponto escolhido
function Ficha({ no }: { no: NoDoMapa | null }) {
  if (!no) {
    return <p className={m.fichaVazia}>Passe o mouse, ou toque, em um ponto do mapa para ver quem está lá e o que faz agora.</p>;
  }
  const mostrados = no.pontos.slice(0, 18);
  return (
    <div className={m.ficha} style={{ ['--cor' as string]: COR_DOS_NOS[no.id] }}>
      <div className={m.fichaTopo}>
        <strong>{no.titulo}</strong>
        <span>{no.agora}</span>
        {no.camada ? (
          <a
            href={`#faixa-${no.camada}`}
            onClick={(e) => {
              const alvo = document.getElementById(`faixa-${no.camada}`);
              if (!alvo) return;
              e.preventDefault();
              alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
              alvo.setAttribute('data-piscar', 'true');
              window.setTimeout(() => alvo.removeAttribute('data-piscar'), 1600);
            }}
          >
            Ver na hierarquia ↓
          </a>
        ) : null}
      </div>
      {mostrados.length > 0 ? (
        <ul className={m.fichaAgentes}>
          {mostrados.map((p) => (
            <li key={p.slug} data-estado={p.estado}>
              <LogoDoAgente tipo={p.tipo} provedor={p.provedor} tamanho={14} />
              <span>{p.nome}</span>
              <i aria-hidden="true" />
            </li>
          ))}
          {no.pontos.length > mostrados.length ? <li className={m.fichaMais}>+{no.pontos.length - mostrados.length}</li> : null}
        </ul>
      ) : (
        <ul className={m.fichaAgentes}>
          {no.metricas.map((x) => (
            <li key={x.rotulo} data-estado="aguardando">
              <span>
                {x.rotulo}: {x.valor}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ o mapa
export function MapaDaOperacao(entrada: EntradaDoMapa) {
  const mapa = useMemo(
    () => montarMapa(entrada),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entrada.frota, entrada.central, entrada.decisoesPendentes, entrada.fluxoConectado, entrada.latenciaApiMs, entrada.agora],
  );
  const reduzido = useMovimentoReduzidoDoNavegador();
  const contRef = useRef<HTMLDivElement>(null);
  const nosRef = useRef<Partial<Record<IdDoNo, HTMLElement | null>>>({});
  const [geo, setGeo] = useState<Geometria | null>(null);
  const [pairando, setPairando] = useState<IdDoNo | null>(null);
  const [fixado, setFixado] = useState<IdDoNo | null>(null);
  const ativo = pairando ?? fixado;

  const registrar = useCallback((id: IdDoNo, el: HTMLElement | null) => {
    nosRef.current[id] = el;
  }, []);

  const medir = useCallback(() => {
    const c = contRef.current;
    if (!c) return;
    // abaixo de 1040 px os cartões empilham e as ligações viram pontes de texto
    if (c.getBoundingClientRect().width < 1040) {
      setGeo(null);
      return;
    }
    setGeo(medirRotas(c, nosRef.current, mapa.ligacoes));
  }, [mapa.ligacoes]);

  useLayoutEffect(() => {
    medir();
  }, [medir, mapa.nos]);

  useEffect(() => {
    const c = contRef.current;
    if (!c || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => medir());
    obs.observe(c);
    for (const el of Object.values(nosRef.current)) if (el) obs.observe(el);
    return () => obs.disconnect();
  }, [medir]);

  const vizinhos = useMemo(() => {
    const s = new Set<IdDoNo>();
    if (!ativo) return s;
    s.add(ativo);
    for (const l of mapa.ligacoes) {
      if (l.de === ativo) s.add(l.para);
      if (l.para === ativo) s.add(l.de);
    }
    return s;
  }, [ativo, mapa.ligacoes]);

  const entradaDe = (id: IdDoNo): string | null => mapa.ligacoes.find((l) => l.para === id && l.tipo !== 'volta')?.rotulo ?? null;
  const noAtivo = mapa.nos.find((n) => n.id === ativo) ?? null;

  return (
    <div className={m.mapa} data-ativo={ativo !== null}>
      <div className={m.palco} ref={contRef}>
        {geo ? <Ligacoes geo={geo} ligacoes={mapa.ligacoes} ativo={ativo} reduzido={reduzido} /> : null}
        <div className={m.grade}>
          {mapa.nos.map((no) => (
            <Cartao
              key={no.id}
              no={no}
              entrada={entradaDe(no.id)}
              ativo={ativo === no.id}
              relacionado={vizinhos.has(no.id)}
              registrar={registrar}
              aoAtivar={setPairando}
              aoSair={() => setPairando(null)}
              aoFixar={(id) => setFixado((f) => (f === id ? null : id))}
            />
          ))}
        </div>
        {geo ? <Rotulos geo={geo} ligacoes={mapa.ligacoes} ativo={ativo} /> : null}
      </div>
      <Ficha no={noAtivo} />
      <Infra infra={mapa.infra} />
    </div>
  );
}
