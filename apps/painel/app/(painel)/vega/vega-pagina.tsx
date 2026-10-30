'use client';

// Página do Vega (02 / Vega): o centro de controle do agente, só com dado real (pedido do Gabriel, 2026-10-28:
// nada de demonstração). Abas: Visão (núcleo ao vivo, números de consumo e por camada), Conexões (mapa A2A com as
// conexões cadastradas), Rotinas (horário, ligar/desligar, rodar agora), Conversas (as recentes, abrir no Chat) e
// Preferências (sons da plataforma e volume, jukebox dos efeitos, som e máscara do Vega, a voz do Vega, rever a abertura).
// ARIA tablist com teclado (setas, Home/End), aba na URL (?aba=…) e lembrada no aparelho.

import React, { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Button, PageHeader, StatTile, rotuloDaTela } from '@painel/ui';
import {
  VegaAoVivo,
  VegaCarregando,
  VegaFala,
  VegaGarraCaida,
  VegaMascara,
  VegaProvider,
  useVega,
  useVegaFavicon,
  useVegaTitle,
  type PontaA2AView,
  type VegaEstado,
} from '@painel/vega';
import { ExternalLink, MessageSquare, Play, Volume2, VolumeX } from 'lucide-react';
import styles from './vega.module.css';
import controle from './controle.module.css';
import { useLiveStream } from '../../../lib/use-live-stream';
import { useResource } from '../../../lib/use-resource';
import { useAgora } from '../../../lib/use-agora';
import { paraEventoVivo } from '../../../lib/vega-ao-vivo';
import { buscarCustos, percentualDeCache } from '../../../features/custos/api';
import { listarConversas } from '../../../features/chat/lib/chat-api';
import { useConnections } from '../../../features/conexoes/useConnections';
import { nosDasConexoes } from '../../../features/conexoes/mapa';
import { RotinasDoVega } from '../../../features/clientes/RotinasDoVega';
import { CartaoDaVoz } from '../../../components/voz/CartaoDaVoz';
import { tempoRelativo } from '../../../features/clientes/api';
import {
  ANUNCIOS,
  type Anuncio,
  type SomDaPlataforma,
  anunciar,
  definirSons,
  definirVolume,
  sonsLigados,
  tocarSom,
  volumeDosSons,
} from '../../../lib/sons';

/** Sprite de luz gerado (GPT, B8-4): AVIF com trilha de alfa e WebP de reserva. Sempre decorativo. */
function SpriteDeLuz({
  nome,
  avif,
  webp,
  largura,
  altura,
  sizes,
  className,
}: {
  nome: string;
  avif: number[];
  webp: number[];
  largura: number;
  altura: number;
  sizes: string;
  className: string;
}) {
  const fonte = (ext: string, ls: number[]) => ls.map((l) => `/painel/vega/${nome}-${l}.${ext} ${l}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={fonte('avif', avif)} sizes={sizes} />
      <img
        src={`/painel/vega/${nome}-${webp[0]}.webp`}
        srcSet={fonte('webp', webp)}
        sizes={sizes}
        alt=""
        className={className}
        width={largura}
        height={altura}
        decoding="async"
      />
    </picture>
  );
}

function CenaCarregando({ altura }: { altura: number }) {
  return (
    <div
      style={{
        minHeight: altura,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 'var(--radius-lg, 18px)',
        background: 'radial-gradient(ellipse at center, #0b0b10 0%, #000 70%)',
        border: '1px solid var(--border-color, rgba(255,255,255,0.08))',
      }}
    >
      <VegaCarregando tamanho={40} mensagem="Vega preparando a cena…" />
    </div>
  );
}

// Cenas pesadas carregam sob demanda, cada uma no seu pedaço; enquanto isso, a máscara mostra o carregando.
const VegaNucleo = dynamic(() => import('@painel/vega/nucleo').then((m) => m.VegaNucleo), {
  ssr: false,
  loading: () => <CenaCarregando altura={480} />,
});
const VegaMapaA2A = dynamic(() => import('@painel/vega/mapa').then((m) => m.VegaMapaA2A), {
  ssr: false,
  loading: () => <CenaCarregando altura={520} />,
});
const VegaAbertura = dynamic(() => import('@painel/vega/abertura').then((m) => m.VegaAbertura), { ssr: false });

export type AbaId = 'visao' | 'conexoes' | 'rotinas' | 'conversas' | 'preferencias';

const ABAS: readonly { id: AbaId; rotulo: string }[] = [
  { id: 'visao', rotulo: 'Visão' },
  { id: 'conexoes', rotulo: 'Conexões' },
  { id: 'rotinas', rotulo: 'Rotinas' },
  { id: 'conversas', rotulo: 'Conversas' },
  { id: 'preferencias', rotulo: 'Preferências' },
];

const STORAGE_ABA_KEY = 'sintetica:vega:aba:ativa';

const NOME_DO_ESTADO: Record<VegaEstado, string> = {
  nascendo: 'nascendo',
  repouso: 'em repouso',
  pensando: 'pensando',
  roteando: 'roteando',
  esperando_voce: 'esperando você',
  ouvindo: 'ouvindo você',
  erro: 'erro',
  concluido: 'concluído',
  mascarado: 'de máscara',
};

const NOME_DA_CAMADA: Record<string, string> = { manager: 'Manager (controle)', worker: 'Worker (execução)', scout: 'Scout (leitura)' };

/** A jukebox da aba Preferências: cada efeito da plataforma e os anúncios da esteira. */
const JUKEBOX: { rotulo: string; som?: SomDaPlataforma; anuncio?: Anuncio }[] = [
  { rotulo: 'Ficha', som: 'moeda' },
  { rotulo: 'Cursor', som: 'selecao' },
  { rotulo: 'Power-up', som: 'powerup' },
  { rotulo: 'Laser', som: 'laser' },
  { rotulo: 'Hiperespaço', som: 'hiperespaco' },
  { rotulo: 'Sonar', som: 'sonar' },
  { rotulo: 'Encaixe', som: 'encaixe' },
  { rotulo: 'Sucesso', som: 'sucesso' },
  { rotulo: 'Erro', som: 'erro' },
  { rotulo: '"You win!"', anuncio: 'avancou' },
  { rotulo: '"Perfect!"', anuncio: 'ganhou' },
  { rotulo: '"K.O."', anuncio: 'perdeu' },
  { rotulo: '"Round two"', anuncio: 'recuou' },
  { rotulo: '"New challenger"', anuncio: 'novo' },
];

const PAPEL: Record<string, string> = {
  core: 'Núcleo',
  infra: 'Infraestrutura',
  coordenador: 'Coordenação',
  executor: 'Execução',
  destino: 'Destino',
};

/** As pontas do núcleo vêm das conexões reais (estado da última verificação), nunca da lista fixa do pacote. */
function pontasReais(nos: readonly { id: string; nome: string; categoria: string; estado: string; ultimoBatimento: string }[]): PontaA2AView[] {
  return nos.map((n) => ({
    id: n.id,
    nome: n.nome,
    papel: PAPEL[n.categoria] ?? n.categoria,
    estado: n.estado === 'working' ? 'working' : n.estado === 'waiting' ? 'waiting' : n.estado === 'error' || n.estado === 'blocked' ? 'error' : 'idle',
    ultimoBatimento: n.ultimoBatimento,
  }));
}

const dolar = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

function VegaPaginaInterna() {
  const vega = useVega();
  const agora = useAgora(60_000);
  const tintaDaLuz = vega.estado === 'erro' ? 'vermelho' : vega.estado === 'esperando_voce' ? 'bronze' : 'lilas';
  const [abaAtiva, setAbaAtiva] = useState<AbaId | null>(null);
  const [abasMontadas, setAbasMontadas] = useState<Set<AbaId>>(() => new Set());
  const [mostrarAbertura, setMostrarAbertura] = useState(false);
  const [som, setSom] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Ao vivo: cada evento do contrato 02 que chega pelo SSE da API mexe no Vega desta página.
  useLiveStream({
    onEvent: (e) => {
      const evento = paraEventoVivo(e);
      if (evento) vega.reagir(evento);
    },
  });

  const custos = useResource({ load: (signal: AbortSignal) => buscarCustos(30, signal) });
  const conversas = useResource({ load: (signal: AbortSignal) => listarConversas(signal) });
  const { connections } = useConnections();
  const nos = useMemo(() => (connections.length && agora ? nosDasConexoes(connections, agora) : undefined), [connections, agora]);

  useEffect(() => {
    setSom(sonsLigados());
    setVolume(volumeDosSons());
    const aoMudar = () => {
      setSom(sonsLigados());
      setVolume(volumeDosSons());
    };
    window.addEventListener('sintetica:sons-mudaram', aoMudar);
    return () => window.removeEventListener('sintetica:sons-mudaram', aoMudar);
  }, []);

  const rotuloAbaAtual = ABAS.find((a) => a.id === (abaAtiva ?? 'visao'))?.rotulo ?? 'Visão';
  useVegaFavicon(vega.estado);
  useVegaTitle(vega.pendencias, rotuloAbaAtual);

  const trocarAba = (novaAba: AbaId, empurrarHistorico = true) => {
    setAbaAtiva(novaAba);
    setAbasMontadas((ant) => new Set([...ant, novaAba]));
    try {
      localStorage.setItem(STORAGE_ABA_KEY, novaAba);
    } catch {
      // storage restrito
    }
    if (empurrarHistorico && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('aba', novaAba);
      window.history.pushState({ aba: novaAba }, '', url.toString());
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const daUrl = params.get('aba') as AbaId | null;
    let inicial: AbaId = daUrl && ABAS.some((a) => a.id === daUrl) ? daUrl : 'visao';
    if (!daUrl) {
      try {
        const lembrada = localStorage.getItem(STORAGE_ABA_KEY) as AbaId | null;
        if (lembrada && ABAS.some((a) => a.id === lembrada)) inicial = lembrada;
      } catch {
        // storage restrito
      }
    }
    setAbaAtiva(inicial);
    setAbasMontadas(new Set([inicial]));
    const onPop = () => {
      const a = new URLSearchParams(window.location.search).get('aba') as AbaId | null;
      if (a && ABAS.some((x) => x.id === a)) trocarAba(a, false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDownTabList = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = ABAS.findIndex((a) => a.id === (abaAtiva ?? 'visao'));
    let novoIdx = idx;
    if (e.key === 'ArrowRight') novoIdx = (idx + 1) % ABAS.length;
    else if (e.key === 'ArrowLeft') novoIdx = (idx - 1 + ABAS.length) % ABAS.length;
    else if (e.key === 'Home') novoIdx = 0;
    else if (e.key === 'End') novoIdx = ABAS.length - 1;
    else return;
    e.preventDefault();
    trocarAba(ABAS[novoIdx].id);
    tabRefs.current[novoIdx]?.focus();
  };

  const painel = (id: AbaId, conteudo: React.ReactNode) =>
    abasMontadas.has(id) ? (
      <section
        role="tabpanel"
        id={`panel-${id}`}
        aria-labelledby={`tab-${id}`}
        hidden={abaAtiva !== id}
        className={controle.painelDaAba}
        style={{ display: abaAtiva === id ? 'flex' : 'none' }}
      >
        {conteudo}
      </section>
    ) : null;

  const c = custos.data;
  const camadas = (c?.by_layer ?? []).slice().sort((a, b) => b.cost_usd - a.cost_usd);
  const maiorCamada = Math.max(0.0001, ...camadas.map((x) => x.cost_usd));
  const lista = conversas.data ?? [];

  return (
    <div className={`vp ${styles.pagina}`}>
      {mostrarAbertura && (
        <VegaAbertura
          forcar
          onConcluido={() => setMostrarAbertura(false)}
          luzDoCorte={
            <SpriteDeLuz nome="gpt-sprite-rastro" avif={[640, 1280]} webp={[640, 1280]} largura={1280} altura={720} sizes="90vw" className={styles.aberturaRastro} />
          }
          luzDoImpacto={
            <SpriteDeLuz nome="gpt-sprite-lampejo" avif={[400, 800]} webp={[400]} largura={800} altura={800} sizes="min(70vw, 520px)" className={styles.aberturaLampejo} />
          }
        />
      )}

      <PageHeader
        eyebrow={rotuloDaTela('vega')}
        title="Vega"
        description="O agente que conduz o A2A: lê os eventos, roteia o trabalho, cuida dos clientes e do CRM e avisa quando precisa de você."
        primaryAction={
          <Link href="/chat" className="s-btn s-btn--primary s-btn--md">
            <MessageSquare size={15} aria-hidden="true" /> Conversar com o Vega
          </Link>
        }
        secondaryActions={
          <div data-testid="vega-estado-vivo" data-estado={vega.estado} data-modo={vega.modo} className={styles.statusVivo}>
            <VegaAoVivo tamanho={34} />
            <div className={styles.statusTexto}>
              <span className={styles.statusRotulo}>Estado ao vivo</span>
              <span className={styles.statusValor}>{NOME_DO_ESTADO[vega.estado]}</span>
            </div>
          </div>
        }
      />

      <nav className={styles.navegacao} aria-label="Seções do Vega">
        <div role="tablist" aria-label="Seções do Vega" onKeyDown={onKeyDownTabList} className={styles.tablist}>
          {ABAS.map((aba, i) => {
            const ativa = aba.id === (abaAtiva ?? 'visao');
            return (
              <button
                key={aba.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`tab-${aba.id}`}
                aria-controls={`panel-${aba.id}`}
                aria-selected={ativa}
                tabIndex={ativa ? 0 : -1}
                onClick={() => trocarAba(aba.id)}
                className={`${styles.tab} ${ativa ? styles.tabAtiva : ''}`}
              >
                <span>{aba.rotulo}</span>
                {aba.id === 'conversas' && lista.length ? <span className={styles.tabSelo}>{lista.length}</span> : null}
              </button>
            );
          })}
        </div>
      </nav>

      {painel(
        'visao',
        <>
          <VegaNucleo
            modo={vega.modo}
            estado={vega.estado}
            fala={vega.fala?.texto}
            pontas={nos ? pontasReais(nos) : []}
            fundoDecorativo={
              <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                <picture style={{ position: 'absolute', inset: 0 }}>
                  <source srcSet="/painel/vega/nucleo-poeira-1376.webp 1376w, /painel/vega/nucleo-poeira-1280.webp 1280w" type="image/webp" />
                  <img src="/painel/vega/nucleo-poeira-1280.webp" alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
                </picture>
                {vega.reduzido ? (
                  <img src={`/painel/vega/grok-luz-${tintaDaLuz}-poster-1280.webp`} alt="" className={styles.nucleoLuz} width={1280} height={720} />
                ) : (
                  <video key={tintaDaLuz} className={styles.nucleoLuz} autoPlay muted loop playsInline preload="metadata" poster={`/painel/vega/grok-luz-${tintaDaLuz}-poster-1280.webp`} width={1280} height={720}>
                    <source src={`/painel/vega/grok-luz-${tintaDaLuz}-loop-1280.webm`} type="video/webm" />
                    <source src={`/painel/vega/grok-luz-${tintaDaLuz}-loop-1280.mp4`} type="video/mp4" />
                  </video>
                )}
              </div>
            }
          />
          {vega.garraCaida && <VegaGarraCaida resumo="A execução encontrou um erro recuperável." onPegar={() => vega.pegarGarra()} />}

          <div className={controle.numeros}>
            <StatTile title="Gasto hoje" value={c ? dolar(c.hoje.cost_usd) : '—'} subtitle={c ? `${c.hoje.calls} chamadas ao modelo` : 'carregando'} />
            <StatTile title="Gasto em 30 dias" value={c ? dolar(c.total.cost_usd) : '—'} subtitle={c ? `${c.total.calls} chamadas` : 'carregando'} />
            <StatTile title="Cache aproveitado" value={c ? `${Math.round(percentualDeCache(c.total))}%` : '—'} subtitle="leitura de cache nos 30 dias" />
            <StatTile title="Conversas" value={String(lista.length)} subtitle={lista[0] ? `última ${tempoRelativo(lista[0].updatedAt)}` : 'nenhuma ainda'} />
          </div>

          <div className={controle.cartao}>
            <div className={controle.cartaoTopo}>
              <h2 className={controle.titulo}>Consumo por camada (30 dias)</h2>
              <Link href="/custos" className={controle.link}>
                Custos <ExternalLink size={12} aria-hidden="true" />
              </Link>
            </div>
            {custos.error ? (
              <p className={controle.nota}>Não consegui ler o consumo: {custos.error}</p>
            ) : camadas.length === 0 ? (
              <p className={controle.nota}>{c ? 'Nenhuma chamada nos últimos 30 dias.' : 'Carregando…'}</p>
            ) : (
              <ul className={controle.barras}>
                {camadas.map((x) => (
                  <li key={x.key}>
                    <span className={controle.barraNome}>{NOME_DA_CAMADA[x.key] ?? x.key}</span>
                    <span className="s-trilho" aria-hidden="true">
                      <span className="s-trilho__luz" style={{ width: `${Math.max(3, (x.cost_usd / maiorCamada) * 100)}%`, display: 'block' }} />
                    </span>
                    <span className={controle.barraValor}>
                      {dolar(x.cost_usd)} · {x.calls}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>,
      )}

      {painel(
        'conexoes',
        <>
          <p className={controle.nota}>As conexões cadastradas no painel, com o estado da última verificação. Detalhes e "verificar agora" ficam em Conexões.</p>
          {/* Só com as conexões reais: sem elas o mapa do pacote cairia nos nós de exemplo. */}
          {nos ? <VegaMapaA2A nos={nos} fundoDecorativo={<div aria-hidden="true" className={styles.mapaTextura} />} /> : <CenaCarregando altura={520} />}
          <Link href="/conexoes" className={controle.link}>
            Abrir Conexões <ExternalLink size={12} aria-hidden="true" />
          </Link>
        </>,
      )}

      {painel('rotinas', <RotinasDoVega titulo="Rotinas do Vega" />)}

      {painel(
        'conversas',
        <div className={controle.cartao}>
          <div className={controle.cartaoTopo}>
            <h2 className={controle.titulo}>Conversas recentes</h2>
            <Link href="/chat" className={controle.link}>
              Abrir o Chat <ExternalLink size={12} aria-hidden="true" />
            </Link>
          </div>
          {conversas.error ? (
            <p className={controle.nota}>Não consegui ler as conversas: {conversas.error}</p>
          ) : lista.length === 0 ? (
            <p className={controle.nota}>{conversas.loading ? 'Carregando…' : 'Nenhuma conversa ainda.'}</p>
          ) : (
            <ul className={controle.conversas}>
              {lista.slice(0, 12).map((t) => (
                <li key={t.id}>
                  <Link href="/chat" className={controle.conversa}>
                    <span className={controle.conversaTitulo}>{t.title || 'Conversa sem título'}</span>
                    {t.description ? <span className={controle.conversaDescricao}>{t.description}</span> : null}
                    <span className={controle.conversaMeta}>
                      {t.messageCount} mensagens · {tempoRelativo(t.updatedAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>,
      )}

      {painel(
        'preferencias',
        <>
          <div className={controle.cartao}>
            <h2 className={controle.titulo}>Sons da plataforma</h2>
            <p className={controle.nota}>Fliperama clássico com viagem espacial em todo o painel; a esteira anuncia os lances. Fica guardado neste aparelho.</p>
            <div className={controle.linha}>
              <Button
                variant={som ? 'primary' : 'secondary'}
                size="sm"
                icon={som ? <Volume2 size={14} /> : <VolumeX size={14} />}
                onClick={() => {
                  definirSons(!som);
                  if (!som) setTimeout(() => tocarSom('moeda'), 30);
                }}
                aria-pressed={som}
              >
                {som ? 'Sons ligados' : 'Sons desligados'}
              </Button>
              <label className={controle.volume}>
                <span>Volume</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  disabled={!som}
                  onChange={(e) => definirVolume(Number(e.target.value))}
                  onPointerUp={() => tocarSom('selecao')}
                  aria-label="Volume dos sons da plataforma"
                />
                <span className={controle.barraValor}>{Math.round(volume * 100)}%</span>
              </label>
            </div>
            <div className={controle.jukebox} role="group" aria-label="Ouvir cada efeito" data-sem-som>
              {JUKEBOX.map((j) => (
                <button
                  key={j.rotulo}
                  type="button"
                  className={controle.ficha}
                  disabled={!som}
                  onClick={() => (j.anuncio ? anunciar(j.anuncio) : j.som && tocarSom(j.som))}
                  title={j.anuncio ? `Fala "${ANUNCIOS[j.anuncio].fala}"` : undefined}
                >
                  <Play size={11} aria-hidden="true" /> {j.rotulo}
                </button>
              ))}
            </div>
          </div>

          <div className={controle.cartao}>
            <h2 className={controle.titulo}>O Vega</h2>
            <div className={controle.opcao}>
              <div>
                <p className={controle.opcaoNome}>
                  <VegaMascara tamanho={18} decorativo /> Máscara (modo sério)
                </p>
                <p className={controle.nota}>Desliga as brincadeiras, as falas e os golpes da garra do Vega. Liga sozinha em erro crítico.</p>
              </div>
              <Button size="sm" variant={vega.mascarado ? 'primary' : 'secondary'} onClick={() => vega.definirMascara(!vega.mascarado)} aria-pressed={vega.mascarado}>
                {vega.mascarado ? 'Tirar a máscara' : 'Pôr a máscara'}
              </Button>
            </div>
            <div className={controle.opcao}>
              <div>
                <p className={controle.opcaoNome}>Sons do próprio Vega</p>
                <p className={controle.nota}>Estrela, garra e queda quando ele reage aos eventos ao vivo.</p>
              </div>
              <Button size="sm" variant={vega.som ? 'primary' : 'secondary'} onClick={() => vega.definirSom(!vega.som)} aria-pressed={vega.som}>
                {vega.som ? 'Ligados' : 'Desligados'}
              </Button>
            </div>
            <div className={controle.opcao}>
              <div>
                <p className={controle.opcaoNome}>Abertura</p>
                <p className={controle.nota}>O corte, a logo e a constelação, com o som do golpe e da ficha.</p>
              </div>
              <Button size="sm" variant="secondary" icon={<Play size={14} />} onClick={() => setMostrarAbertura(true)}>
                Rever a abertura
              </Button>
            </div>
            <div className={controle.falaDoVega}>
              <VegaFala />
            </div>
          </div>

          <CartaoDaVoz classes={controle} />
        </>,
      )}
    </div>
  );
}

export function VegaPagina() {
  return (
    <VegaProvider>
      <VegaPaginaInterna />
    </VegaProvider>
  );
}
