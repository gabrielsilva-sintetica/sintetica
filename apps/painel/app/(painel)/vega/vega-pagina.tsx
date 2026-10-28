'use client';

// Página Vega: O agente do painel no nível do site da Sintetica v2.
// 6 Abas semânticas: Visão, Conexões, Estados, Garra, Voz, Preferências.
// ARIA tablist/tab/tabpanel, teclado completo (setas, Home/End), URL (?aba=...),
// última aba lembrada (localStorage), montagem preguiçosa, selos, favicon e título dinâmicos.

import React, { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import dynamic from 'next/dynamic';
import styles from './vega.module.css';
import {
  ESTADOS,
  FERRAMENTAS,
  NOME_DA_FERRAMENTA,
  VegaAoVivo,
  VegaAvatar,
  VegaFala,
  VegaGarraCaida,
  VegaMarca,
  VegaMarcaCanvas,
  VegaMascara,
  VegaCarregando,
  VegaLockup,
  VegaGrade,
  VegaLifeBar,
  VegaProvider,
  VegaRodada,
  VegaRouting,
  VegaSequencia,
  VegaWordmark,
  VegaGolpe,
  VegaCenaOnda,
  tabelaDeReacoes,
  useVega,
  useVegaFavicon,
  useVegaTitle,
  CORES,
  type EventoVivo,
  type Ferramenta,
  type VegaEstado,
  type VegaModo,
} from '@painel/vega';
import { useLiveStream } from '../../../lib/use-live-stream';
import { useEmDemonstracao } from '../../../lib/use-demo';
import { paraEventoVivo } from '../../../lib/vega-ao-vivo';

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

// Cenas pesadas carregam sob demanda, cada uma no seu pedaço; enquanto isso, a máscara mostra o carregando.
function CenaCarregando({ altura }: { altura: number }) {
  return (
    <div
      className="vp-cena-carregando"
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
const VegaNucleo = dynamic(() => import('@painel/vega/nucleo').then((m) => m.VegaNucleo), {
  ssr: false,
  loading: () => <CenaCarregando altura={560} />,
});
const VegaMapaA2A = dynamic(() => import('@painel/vega/mapa').then((m) => m.VegaMapaA2A), {
  ssr: false,
  loading: () => <CenaCarregando altura={520} />,
});
const VegaAbertura = dynamic(() => import('@painel/vega/abertura').then((m) => m.VegaAbertura), { ssr: false });

export type AbaId = 'visao' | 'conexoes' | 'estados' | 'garra' | 'voz' | 'preferencias';

interface AbaMeta {
  id: AbaId;
  rotulo: string;
  selo?: string | null;
}

const ABAS: readonly AbaMeta[] = [
  { id: 'visao', rotulo: 'Visão' },
  { id: 'conexoes', rotulo: 'Conexões', selo: 'ao vivo' },
  { id: 'estados', rotulo: 'Estados' },
  { id: 'garra', rotulo: 'Garra' },
  { id: 'voz', rotulo: 'Voz' },
  { id: 'preferencias', rotulo: 'Preferências' },
];

const STORAGE_ABA_KEY = 'sintetica:vega:aba:ativa';

const EVENTOS_DE_DEMONSTRACAO: { rotulo: string; evento: EventoVivo }[] = [
  { rotulo: 'run_started', evento: { type: 'run_started', summary: 'Claude Code A começou a branch B7.', data: { tool: 'claude_code' } } },
  { rotulo: 'progress · working', evento: { type: 'progress', summary: 'Antigravity trabalhando no polimento.', data: { state: 'working', tool: 'antigravity' } } },
  { rotulo: 'progress · waiting', evento: { type: 'progress', summary: 'Cursor esperando a sua confirmação.', data: { state: 'waiting', tool: 'cursor_cloud' } } },
  { rotulo: 'progress · blocked', evento: { type: 'progress', summary: 'Colab bloqueado: falta login no WSL.', data: { state: 'blocked', tool: 'colab' } } },
  { rotulo: 'progress · idle', evento: { type: 'progress', summary: 'Grok parado, sem fila.', data: { state: 'idle', tool: 'grok_bot' } } },
  { rotulo: 'progress · limit_reached', evento: { type: 'progress', summary: 'Claude Code A bateu o limite da conta.', data: { state: 'limit_reached', tool: 'claude_code' } } },
  { rotulo: 'progress · error', evento: { type: 'progress', summary: 'Antigravity falhou no passo 3.', data: { state: 'error', tool: 'antigravity' } } },
  { rotulo: 'run_ended', evento: { type: 'run_ended', summary: 'Branch B7 terminou com o aceite verde.' } },
  { rotulo: 'error', evento: { type: 'error', severity: 'error', summary: 'O Colab perdeu a sessão no passo 3.', data: { tool: 'colab' } } },
  { rotulo: 'blocked', evento: { type: 'blocked', summary: 'A B6 precisa do seu login no Google.' } },
  { rotulo: 'account_limit_reached', evento: { type: 'account_limit_reached', summary: 'Conta A do Claude Code no limite.', data: { tool: 'claude_code' } } },
  { rotulo: 'account_switched', evento: { type: 'account_switched', summary: 'Troquei para a conta B do Claude Code.', data: { tool: 'claude_code' } } },
  { rotulo: 'commit_made', evento: { type: 'commit_made', summary: 'Commit na feat/painel-vega.' } },
  { rotulo: 'continuity_saved', evento: { type: 'continuity_saved', summary: 'Continuidade da B3 salva.' } },
  { rotulo: 'audit_finding', evento: { type: 'audit_finding', severity: 'warning', summary: 'Auditoria: item B2-4 sem evidência.' } },
  { rotulo: 'packet_claimed', evento: { type: 'packet_claimed', summary: 'O Grok pegou o packet da B5.', data: { tool: 'grok_bot' } } },
  { rotulo: 'packet_completed', evento: { type: 'packet_completed', summary: 'Packet da B5 concluído.', data: { tool: 'grok_bot' } } },
  { rotulo: 'packet_failed', evento: { type: 'packet_failed', summary: 'Packet da B4 falhou no Colab.', data: { tool: 'colab' } } },
  { rotulo: 'cursor_run', evento: { type: 'cursor_run', summary: 'Cursor Cloud rodando o packet 12.' } },
  { rotulo: 'colab_job', evento: { type: 'colab_job', summary: 'Colab rodando o job de teste.' } },
  { rotulo: 'command_ack', evento: { type: 'command_ack', summary: 'O Grok confirmou o comando.' } },
  { rotulo: 'note', evento: { type: 'note', summary: 'Nota do Grok: fila limpa.' } },
  { rotulo: 'critical', evento: { type: 'error', severity: 'critical', summary: 'Incidente crítico: a API do painel caiu.' } },
];

const FATOS = [
  '1. A estrela Vega foi a régua do brilho: a escala de magnitude dos astrônomos foi calibrada nela. O Vega mede e audita os outros agentes.',
  '2. Foi a estrela polar há uns 12 mil anos e volta a ser por volta do ano 13.700. É a estrela-guia.',
  '3. Foi a primeira estrela fotografada depois do Sol, em 1850. O Vega registra tudo.',
  '4. No filme Contato, o sinal vem de Vega. Agente para agente é comunicação.',
  '5. No Japão, o lutador da garra se chama Balrog, e "Vega" é o nome do ditador (no Ocidente, M. Bison). Os nomes foram trocados no Ocidente.',
];

const SEGREDOS = [
  'Segure ← por 2 segundos e solte apertando →: Rolling Crystal Flash.',
  'Segure ↓ por 2 segundos e solte apertando ↑: Flying Barcelona Attack. A garra mergulha no item mais urgente da tela.',
  'No celular: toque longo de 2 segundos no símbolo do menu e deslize para o lado (Rolling) ou para cima (Barcelona).',
  'Os comandos não funcionam com o foco num campo de texto, nem com a máscara ativa.',
];

const NOME_DO_ESTADO: Record<VegaEstado, string> = {
  nascendo: 'nascendo',
  repouso: 'em repouso',
  pensando: 'pensando',
  roteando: 'roteando',
  esperando_voce: 'esperando você',
  erro: 'erro',
  concluido: 'concluído',
  mascarado: 'de máscara',
};

const moeda = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function VegaPaginaInterna() {
  const vega = useVega();
  // A luz da Visão segue a cor do estado (a mesma regra de corDoEstado): erro, esperando você ou a cor do Vega.
  const tintaDaLuz = vega.estado === 'erro' ? 'vermelho' : vega.estado === 'esperando_voce' ? 'bronze' : 'lilas';

  // Ler aba inicial: começa null no servidor/montagem para não montar a Visão antes de saber a aba real (B8-3 pendência 1)
  const [abaAtiva, setAbaAtiva] = useState<AbaId | null>(null);

  // Conjunto de abas já visitadas para montagem preguiçosa (lazy mounting)
  const [abasMontadas, setAbasMontadas] = useState<Set<AbaId>>(() => new Set());

  // Estados locais para interatividade e demonstração
  const [modoPalco, setModoPalco] = useState<VegaModo>('monograma');
  const [estadoPalco, setEstadoPalco] = useState<VegaEstado>('repouso');
  const [mostrarGolpe, setMostrarGolpe] = useState(false);
  const [mostrarCenaOnda, setMostrarCenaOnda] = useState(false);
  const [mostrarAbertura, setMostrarAbertura] = useState(false);
  const [custoSimulado, setCustoSimulado] = useState(3.1);
  const [golpeNaoVisto, setGolpeNaoVisto] = useState(false);

  // Ao vivo de verdade: cada evento do contrato 02 que chega pelo SSE da API passa pela mesma tabela de reações
  // do simulador (que continua abaixo, rotulado como demonstração). No modo demonstração não há fluxo (como no layout).
  const demonstracao = useEmDemonstracao();
  useLiveStream({
    enabled: !demonstracao,
    onEvent: (e) => {
      const evento = paraEventoVivo(e);
      if (!evento) return;
      vega.reagir(evento);
      if (evento.type === 'packet_completed' || evento.type === 'run_ended') setGolpeNaoVisto(true);
    },
  });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Título e Favicon dinâmicos da aba do navegador (B8-16)
  const rotuloAbaAtual = ABAS.find((a) => a.id === (abaAtiva ?? 'visao'))?.rotulo ?? 'Visão';
  useVegaFavicon(vega.estado);
  useVegaTitle(vega.pendencias, rotuloAbaAtual);

  // Sincronizar URL e histórico ao trocar de aba
  const trocarAba = (novaAba: AbaId, empurrarHistorico = true) => {
    setAbaAtiva(novaAba);
    setAbasMontadas((ant) => new Set([...ant, novaAba]));
    if (novaAba === 'garra') setGolpeNaoVisto(false);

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

  // Aba inicial decidida no cliente: da URL; senão, do localStorage; senão, 'visao'.
  useEffect(() => {
    if (typeof window === 'undefined') return;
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
  }, []);

  // Suporte ao botão voltar/avançar do navegador (popstate)
  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      const daUrl = params.get('aba') as AbaId | null;
      if (daUrl && ABAS.some((a) => a.id === daUrl)) {
        trocarAba(daUrl, false);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Navegação ARIA por teclado: setas, Home e End com foco itinerante
  const onKeyDownTabList = (e: KeyboardEvent<HTMLDivElement>) => {
    const ativaEfetiva = abaAtiva ?? 'visao';
    const idx = ABAS.findIndex((a) => a.id === ativaEfetiva);
    let novoIdx = idx;

    if (e.key === 'ArrowRight') {
      novoIdx = (idx + 1) % ABAS.length;
    } else if (e.key === 'ArrowLeft') {
      novoIdx = (idx - 1 + ABAS.length) % ABAS.length;
    } else if (e.key === 'Home') {
      novoIdx = 0;
    } else if (e.key === 'End') {
      novoIdx = ABAS.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const novaAba = ABAS[novoIdx].id;
    trocarAba(novaAba);
    tabRefs.current[novoIdx]?.focus();
  };

  return (
    <div className={`vp ${styles.pagina}`}>
      {/* Cena de abertura sob demanda */}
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

      {/* Golpes e sobreposições */}
      {mostrarGolpe && <VegaGolpe reduzido={vega.reduzido} />}
      {mostrarGolpe && !vega.reduzido && (
        <div className={styles.golpeLuz} aria-hidden="true">
          <SpriteDeLuz nome="gpt-sprite-golpe" avif={[600, 1200]} webp={[600]} largura={1200} altura={1200} sizes="min(80vw, 720px)" className={styles.golpeRastro} />
          <SpriteDeLuz nome="gpt-sprite-anel" avif={[600, 1200]} webp={[600]} largura={1200} altura={1200} sizes="min(80vw, 720px)" className={styles.golpeAnel} />
        </div>
      )}
      {mostrarCenaOnda && (
        <VegaCenaOnda
          titulo="Onda B integrada."
          fala={vega.brincadeira ? 'Sem um arranhão.' : null}
          fundoDecorativo={
            <div style={{ position: 'absolute', inset: 0 }}>
              <picture style={{ width: '100%', height: '100%' }}>
                <source srcSet="/painel/vega/onda-explosao-1376.webp 1376w, /painel/vega/onda-explosao-1280.webp 1280w" type="image/webp" />
                <img src="/painel/vega/onda-explosao-1280.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </picture>
              {/* Varredura de luz (Grok, B8-4): 3 s, uma vez; com movimento reduzido, só o pôster */}
              {vega.reduzido ? (
                <img src="/painel/vega/grok-varredura-poster-1280.webp" alt="" className={styles.ondaVarredura} width={1280} height={720} />
              ) : (
                <video className={styles.ondaVarredura} autoPlay muted playsInline preload="auto" poster="/painel/vega/grok-varredura-poster-1280.webp" width={1280} height={720}>
                  <source src="/painel/vega/grok-varredura-1280.webm" type="video/webm" />
                  <source src="/painel/vega/grok-varredura-1280.mp4" type="video/mp4" />
                </video>
              )}
              {!vega.reduzido && (
                <SpriteDeLuz nome="gpt-sprite-anel" avif={[600, 1200]} webp={[600]} largura={1200} altura={1200} sizes="min(90vw, 900px)" className={styles.ondaAnel} />
              )}
            </div>
          }
        />
      )}

      {/* Topo da Página */}
      <header className={`vp-topo ${styles.cabecalho}`}>
        <div className={styles.cabecalhoIdentidade}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <VegaLockup tamanhoMascara={32} />
            <span className={styles.cabecalhoBadge}>
              agente do painel
            </span>
          </div>
          <p className={styles.cabecalhoDescricao}>
            Quem conduz o A2A: lê os eventos, roteia o trabalho e avisa quando precisa de você.
          </p>
        </div>

        {/* Avatar e estado ao vivo no canto superior */}
        <div className={styles.cabecalhoStatus}>
          <div
            data-testid="vega-estado-vivo"
            data-estado={vega.estado}
            data-modo={vega.modo}
            className={styles.statusVivo}
          >
            <VegaAoVivo tamanho={36} />
            <div className={styles.statusTexto}>
              <span className={styles.statusRotulo}>Estado ao vivo</span>
              <span className={styles.statusValor}>{NOME_DO_ESTADO[vega.estado]}</span>
            </div>
          </div>
          <VegaFala />
          <VegaAvatar tamanho={36} />
        </div>
      </header>

      {/* Controle de Abas Semântico (ARIA Tablist) */}
      <nav className={styles.navegacao} aria-label="Seções do Vega">
        <div
          role="tablist"
          aria-label="Abas de visualização do Vega"
          onKeyDown={onKeyDownTabList}
          className={styles.tablist}
        >
          {ABAS.map((aba, i) => {
            const isAtiva = aba.id === (abaAtiva ?? 'visao');
            let selo = aba.selo;
            if (aba.id === 'estados') selo = NOME_DO_ESTADO[vega.estado];
            if (aba.id === 'garra' && golpeNaoVisto) selo = '●';

            return (
              <button
                key={aba.id}
                ref={(el) => { tabRefs.current[i] = el; }}
                role="tab"
                id={`tab-${aba.id}`}
                aria-controls={`panel-${aba.id}`}
                aria-selected={isAtiva}
                tabIndex={isAtiva ? 0 : -1}
                onClick={() => trocarAba(aba.id)}
                className={`${styles.tab} ${isAtiva ? styles.tabAtiva : ''}`}
              >
                <span>{aba.rotulo}</span>
                {selo && (
                  <span className={styles.tabSelo}>
                    {selo}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* CONTEÚDO DAS ABAS COM MONTAGEM PREGUIÇOSA */}

      {/* ABA 1: VISÃO */}
      {abasMontadas.has('visao') && (
        <section
          role="tabpanel"
          id="panel-visao"
          aria-labelledby="tab-visao"
          hidden={abaAtiva !== 'visao'}
          style={{ display: abaAtiva === 'visao' ? 'flex' : 'none', flexDirection: 'column', gap: '28px', marginTop: '21px' }}
        >
          <div className={styles.secaoCabecalho}>
            <span className={styles.secaoRotulo}>[01 / Visão]</span>
            <h2 className={styles.secaoTitulo}>O Núcleo do Vega</h2>
            <p className={styles.secaoSubtitulo}>
              Quem conduz o A2A: lê os eventos em tempo real, roteia o trabalho e avisa no momento exato em que precisa de uma decisão humana.
            </p>
          </div>

          {/* Hero com o VegaNucleo com camadas de profundidade (B8-3) */}
          <VegaNucleo
            modo={vega.modo}
            estado={vega.estado}
            fala={vega.fala?.texto}
            fundoDecorativo={
              <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                {/* Camada 1: Campo de poeira cósmica distante */}
                <picture style={{ position: 'absolute', inset: 0 }}>
                  <source srcSet="/painel/vega/nucleo-poeira-1376.webp 1376w, /painel/vega/nucleo-poeira-1280.webp 1280w" type="image/webp" />
                  <img
                    src="/painel/vega/nucleo-poeira-1280.webp"
                    alt=""
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }}
                  />
                </picture>
                {/* Camada 2: Névoa volumétrica suave e feixe difuso */}
                <picture style={{ position: 'absolute', inset: 0 }}>
                  <source srcSet="/painel/vega/nucleo-nevoa-1376.webp 1376w, /painel/vega/nucleo-nevoa-1280.webp 1280w" type="image/webp" />
                  <img
                    src="/painel/vega/nucleo-nevoa-1280.webp"
                    alt=""
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35, mixBlendMode: 'screen' }}
                  />
                </picture>
                {/* Camada 3: luz volumétrica (Grok, B8-4) na cor do estado, pré-renderizada em 3 versões; com movimento reduzido, só o pôster */}
                {vega.reduzido ? (
                  <img src={`/painel/vega/grok-luz-${tintaDaLuz}-poster-1280.webp`} alt="" className={styles.nucleoLuz} width={1280} height={720} />
                ) : (
                  <video
                    key={tintaDaLuz}
                    className={styles.nucleoLuz}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    poster={`/painel/vega/grok-luz-${tintaDaLuz}-poster-1280.webp`}
                    width={1280}
                    height={720}
                  >
                    <source src={`/painel/vega/grok-luz-${tintaDaLuz}-loop-1280.webm`} type="video/webm" />
                    <source src={`/painel/vega/grok-luz-${tintaDaLuz}-loop-1280.mp4`} type="video/mp4" />
                  </video>
                )}
                {/* Camada 4: brilhos (Grok, T24) e partículas próximas (Grok, B8-4) numa imagem só, somada como luz */}
                <picture>
                  <source type="image/avif" srcSet="/painel/vega/nucleo-luzes-1792.avif 1792w, /painel/vega/nucleo-luzes-1280.avif 1280w" sizes="(max-width: 768px) 100vw, 1100px" />
                  <img
                    src="/painel/vega/nucleo-luzes-1280.webp"
                    srcSet="/painel/vega/nucleo-luzes-1792.webp 1792w, /painel/vega/nucleo-luzes-1280.webp 1280w"
                    sizes="(max-width: 768px) 100vw, 1100px"
                    alt=""
                    loading="lazy"
                    className={styles.nucleoLuzes}
                    width={1792}
                    height={1008}
                  />
                </picture>
              </div>
            }
          />

          {/* Garra caída se erro recuperável */}
          {vega.garraCaida && (
            <VegaGarraCaida
              resumo="A execução encontrou um erro recuperável."
              onPegar={() => vega.pegarGarra()}
            />
          )}

          {/* Gaveta do Simulador de eventos de demonstração */}
          <details
            open
            className={styles.simuladorGaveta}
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '18px 21px',
            }}
          >
            <summary style={{ cursor: 'pointer', fontSize: '15px', fontWeight: 600, color: 'var(--text-soft, #c9c9d1)' }}>
              Simulador de eventos (demonstração)
            </summary>
            <div className="vp-botoes vp-eventos" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
              {EVENTOS_DE_DEMONSTRACAO.map((item) => (
                <button
                  key={item.rotulo}
                  type="button"
                  data-evento={item.rotulo}
                  onClick={() => {
                    vega.reagir(item.evento);
                    if (item.evento.type === 'packet_completed' || item.evento.type === 'run_ended') {
                      setGolpeNaoVisto(true);
                    }
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color, rgba(255,255,255,0.12))',
                    background: 'var(--bg-card, #111114)',
                    color: '#ffffff',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {item.rotulo}
                </button>
              ))}
            </div>
          </details>
        </section>
      )}

      {/* ABA 2: CONEXÕES */}
      {abasMontadas.has('conexoes') && (
        <section
          role="tabpanel"
          id="panel-conexoes"
          aria-labelledby="tab-conexoes"
          hidden={abaAtiva !== 'conexoes'}
          style={{ display: abaAtiva === 'conexoes' ? 'block' : 'none', marginTop: '21px' }}
        >
          <div className={styles.secaoCabecalho} style={{ marginBottom: '24px' }}>
            <span className={styles.secaoRotulo}>[02 / Conexões]</span>
            <h2 className={styles.secaoTitulo}>Mapa Vivo de Comunicação A2A</h2>
            <p className={styles.secaoSubtitulo}>
              Fluxo em tempo real entre o núcleo Vega, a API em Rust, o banco Supabase, o Grok Bot e as ferramentas de execução.
            </p>
          </div>
          <VegaMapaA2A
            fundoDecorativo={<div aria-hidden="true" className={styles.mapaTextura} />}
          />
        </section>
      )}

      {/* ABA 3: ESTADOS (BIBLIOTECA INTERATIVA) */}
      {abasMontadas.has('estados') && (
        <section
          role="tabpanel"
          id="panel-estados"
          aria-labelledby="tab-estados"
          hidden={abaAtiva !== 'estados'}
          style={{ display: abaAtiva === 'estados' ? 'flex' : 'none', flexDirection: 'column', gap: '28px', marginTop: '21px' }}
        >
          <div className={styles.secaoCabecalho}>
            <span className={styles.secaoRotulo}>[03 / Estados]</span>
            <h2 className={styles.secaoTitulo}>Palco e Biblioteca de Estados</h2>
            <p className={styles.secaoSubtitulo}>
              Simulação interativa dos 8 estados em cada um dos 3 modos (Monograma, Garra e Estrela).
            </p>
          </div>
          {/* Palco interativo para teste de estados nos 3 modos */}
          <div
            data-testid="vega-palco"
            style={{
              background: '#000000',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.12))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '34px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '24px',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {(['Monograma (rosto)', 'Garra (brincadeira)', 'Estrela (secundária)'] as const).map((label) => {
                const modo = label.startsWith('Garra') ? 'garra' : label.startsWith('Estrela') ? 'estrela' : 'monograma';
                const isPressed = modoPalco === modo;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={isPressed}
                    onClick={() => setModoPalco(modo)}
                    className="vega-botao"
                    style={{ borderColor: isPressed ? CORES.vega : undefined }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Renderização do símbolo no palco */}
            <div style={{ margin: '16px 0' }}>
              <VegaMarca
                modo={modoPalco}
                estado={estadoPalco}
                tamanho={140}
                decorativo={false}
              />
            </div>

            {/* Botoes de selecao de estado */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
              {ESTADOS.map((st) => (
                <button
                  key={st}
                  type="button"
                  data-estado={st}
                  aria-pressed={estadoPalco === st}
                  onClick={() => setEstadoPalco(st)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: estadoPalco === st ? `1px solid ${CORES.vega}` : '1px solid rgba(255,255,255,0.12)',
                    background: estadoPalco === st ? 'var(--bg-raised, #17171c)' : 'transparent',
                    color: '#ffffff',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Biblioteca dos 8 Estados do Vega (B8-3) */}
          <div className={styles.cartaoVidro}>
            <div className={styles.secaoCabecalho}>
              <span className={styles.secaoRotulo}>[03 / Biblioteca de Estados]</span>
              <h3 className={styles.secaoTitulo} style={{ fontSize: '18px' }}>Catálogo Visual dos 8 Estados</h3>
              <p className={styles.secaoSubtitulo}>
                Cada estado do Vega expressa visualmente a atividade interna dos agentes através de variações de cor, halo violeta e pulsos de luz nos traços.
              </p>
            </div>
            <div className={styles.gradeEstados}>
              {ESTADOS.map((st) => (
                <div key={st} className={styles.cartaoEstado}>
                  <VegaMarca modo={modoPalco} estado={st} tamanho={60} decorativo={true} />
                  <h4 className={styles.cartaoEstadoTitulo}>{NOME_DO_ESTADO[st]}</h4>
                  <span className={styles.cartaoEstadoEvento}>estado: {st}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tabela de regras de transição */}
          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '21px',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Evento → reação</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))', textAlign: 'left' }}>
                  <th style={{ padding: '8px' }}>Evento</th>
                  <th style={{ padding: '8px' }}>Reação</th>
                </tr>
              </thead>
              <tbody>
                {tabelaDeReacoes().map((linha, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '8px', fontFamily: 'monospace' }}>{linha.evento}</td>
                    <td style={{ padding: '8px', color: 'var(--text-soft, #c9c9d1)' }}>{linha.reacao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ABA 4: GARRA (BRINCADEIRA INTERNA) */}
      {abasMontadas.has('garra') && (
        <section
          role="tabpanel"
          id="panel-garra"
          aria-labelledby="tab-garra"
          hidden={abaAtiva !== 'garra'}
          style={{ display: abaAtiva === 'garra' ? 'flex' : 'none', flexDirection: 'column', gap: '28px', marginTop: '21px' }}
        >
          <div className={styles.secaoCabecalho}>
            <span className={styles.secaoRotulo}>[04 / Garra]</span>
            <h2 className={styles.secaoTitulo}>Camada Garra &amp; Comemorações</h2>
            <p className={styles.secaoSubtitulo}>
              A faceta de ação e combate a gargalos: barra de vida de custos diários, golpes visuais e comandos de carga.
            </p>
          </div>
          {/* Barra de vida e medidor de custos */}
          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '21px',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Barra de vida: custo do dia contra o teto</h3>
            <VegaLifeBar
              valor={custoSimulado}
              teto={10}
              rotulo="Consumo de Computação"
              formatar={moeda}
            />
            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="vega-botao"
                onClick={() => setCustoSimulado((v) => Math.min(10, v + 2))}
              >
                + R$ 2,00
              </button>
              <button
                type="button"
                className="vega-botao"
                onClick={() => setCustoSimulado(1.5)}
              >
                Resetar custo
              </button>
            </div>
          </div>

          {/* Teste dos golpes da garra e comemoração */}
          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '21px',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Golpes e efeitos</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                className="vega-botao"
                onClick={() => {
                  setMostrarGolpe(true);
                  setTimeout(() => setMostrarGolpe(false), 700);
                }}
              >
                Golpe de conclusão
              </button>
              <button
                type="button"
                className="vega-botao"
                onClick={() => {
                  setMostrarCenaOnda(true);
                  setTimeout(() => setMostrarCenaOnda(false), 3100);
                }}
              >
                Cena de onda integrada
              </button>
              <button
                type="button"
                className="vega-botao"
                onClick={() => vega.dispararSegredo('rolling')}
              >
                Rolling Crystal Flash
              </button>
              <button
                type="button"
                className="vega-botao"
                onClick={() => vega.dispararSegredo('barcelona')}
              >
                Flying Barcelona Attack
              </button>
            </div>
          </div>

          {/* A grade da fila vazia com ambientação de perspectiva luminosa */}
          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '24px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <picture aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
              <source srcSet="/painel/vega/grade-perspectiva-1376.webp 1376w, /painel/vega/grade-perspectiva-1280.webp 1280w" type="image/webp" />
              <img
                src="/painel/vega/grade-perspectiva-1280.webp"
                alt=""
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.18 }}
              />
            </picture>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Fila vazia</h3>
              <VegaGrade />
            </div>
          </div>

          {/* Segredos de Teclado e Gesto */}
          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '21px',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Comandos secretos</h3>
            <ul style={{ paddingLeft: '20px', color: 'var(--text-soft, #c9c9d1)', fontSize: '14px', lineHeight: 1.6 }}>
              {SEGREDOS.map((seg, i) => (
                <li key={i}>{seg}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ABA 5: VOZ */}
      {abasMontadas.has('voz') && (
        <section
          role="tabpanel"
          id="panel-voz"
          aria-labelledby="tab-voz"
          hidden={abaAtiva !== 'voz'}
          style={{ display: abaAtiva === 'voz' ? 'flex' : 'none', flexDirection: 'column', gap: '28px', marginTop: '21px' }}
        >
          <div className={styles.secaoCabecalho}>
            <span className={styles.secaoRotulo}>[05 / Voz]</span>
            <h2 className={styles.secaoTitulo}>Identidade, Origem &amp; Tom de Voz</h2>
            <p className={styles.secaoSubtitulo}>
              A história da estrela Vega, o sinal de Contato e os princípios de linguagem curta, direta e sem bajulação.
            </p>
          </div>
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '28px',
            }}
          >
            {/* Fundo da constelação de Lira gerado com srcset */}
            <picture aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
              <source type="image/avif" srcSet="/painel/vega/gpt-ceu-constelacao-1672.avif 1672w, /painel/vega/gpt-ceu-constelacao-1280.avif 1280w" />
              <source type="image/webp" srcSet="/painel/vega/gpt-ceu-constelacao-1672.webp 1672w, /painel/vega/gpt-ceu-constelacao-1280.webp 1280w" />
              <img
                src="/painel/vega/gpt-ceu-constelacao-1280.webp"
                alt=""
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.28 }}
              />
            </picture>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Por que Vega</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {FATOS.map((f, i) => (
                  <p key={i} style={{ margin: 0, color: 'var(--text-soft, #c9c9d1)', fontSize: '14px', lineHeight: 1.6 }}>
                    {f}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '24px',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>Como o Vega fala</h3>
            <ul style={{ paddingLeft: '20px', color: 'var(--text-soft, #c9c9d1)', fontSize: '14px', lineHeight: 1.6 }}>
              <li><strong>Calma, direta e curta.</strong> Em PT-BR, primeira pessoa. Sem bajulação nem emoji.</li>
              <li><strong>A informação vem primeiro.</strong> Se houver falha, avisa na hora em mensagem própria.</li>
              <li><strong>Palavras proibidas:</strong> chatbot, bot, FAQ, dashboard (chamar de painel). Não se diz robô nem assistente.</li>
              <li><strong>Orçamento de brincadeira:</strong> no máximo 1 frase a cada 10 min de conversa. Zero em erros críticos ou decisões financeiras/sensíveis.</li>
            </ul>
          </div>
        </section>
      )}

      {/* ABA 6: PREFERÊNCIAS */}
      {abasMontadas.has('preferencias') && (
        <section
          role="tabpanel"
          id="panel-preferencias"
          aria-labelledby="tab-preferencias"
          hidden={abaAtiva !== 'preferencias'}
          style={{ display: abaAtiva === 'preferencias' ? 'flex' : 'none', flexDirection: 'column', gap: '28px', marginTop: '21px' }}
        >
          <div className={styles.secaoCabecalho}>
            <span className={styles.secaoRotulo}>[06 / Preferências]</span>
            <h2 className={styles.secaoTitulo}>Preferências do Usuário &amp; Modo Máscara</h2>
            <p className={styles.secaoSubtitulo}>
              Controle de efeitos sonoros, abertura do painel, máscara de foco corporativo e simulação do salto Barcelona.
            </p>
          </div>
          <div
            style={{
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-lg, 18px)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '18px' }}>Preferências</h3>

            {/* Alternar máscara */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <label htmlFor="vega-mascara" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>
                  <VegaMascara tamanho={20} decorativo />
                  Máscara (modo sério)
                </label>
                <p style={{ margin: '4px 0 0', color: 'var(--text-muted, #8e8e93)', fontSize: '13px' }}>
                  Desliga todas as brincadeiras, sons e golpes da garra. Ativa sozinha em erro critical.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="checkbox"
                  id="vega-mascara"
                  data-testid="vega-mascara"
                  checked={vega.mascarado}
                  onChange={(e) => vega.definirMascara(e.target.checked)}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <button
                  type="button"
                  className="vega-botao"
                  onClick={() => vega.definirMascara(!vega.mascarado)}
                >
                  {vega.mascarado ? 'Tirar a máscara' : 'Pôr a máscara'}
                </button>
              </div>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-color, rgba(255,255,255,0.08))' }} />

            {/* Alternar Som */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <strong style={{ fontSize: '15px' }}>Som</strong>
                <p style={{ margin: '4px 0 0', color: 'var(--text-muted, #8e8e93)', fontSize: '13px' }}>
                  Áudios gerados em código puro por síntese harmônica. Sem arquivos de mídia.
                </p>
              </div>
              <button
                type="button"
                className="vega-botao"
                onClick={() => vega.definirSom(!vega.som)}
              >
                {vega.som ? 'Desligar som' : 'Ligar som'}
              </button>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-color, rgba(255,255,255,0.08))' }} />

            {/* Ver a Abertura */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <strong style={{ fontSize: '15px' }}>Abertura</strong>
                <p style={{ margin: '4px 0 0', color: 'var(--text-muted, #8e8e93)', fontSize: '13px' }}>
                  Reproduzir a coreografia do Corte e a constelação de Lira.
                </p>
              </div>
              <button
                type="button"
                className="vega-botao"
                onClick={() => setMostrarAbertura(true)}
              >
                Ver a abertura
              </button>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-color, rgba(255,255,255,0.08))' }} />

            {/* Teste de Pendências (Afeta título e ícone da aba) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <strong style={{ fontSize: '15px' }}>Pendências (demonstração)</strong>
                <p style={{ margin: '4px 0 0', color: 'var(--text-muted, #8e8e93)', fontSize: '13px' }}>
                  Atualiza o número de pendências e o estado de espera no favicon e título.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="vega-botao"
                  onClick={() => vega.definirPendencias(vega.pendencias + 1)}
                >
                  Mais uma
                </button>
                <button
                  type="button"
                  className="vega-botao"
                  onClick={() => vega.definirPendencias(0)}
                >
                  Zerar
                </button>
              </div>
            </div>
          </div>

          {/* Teste de alvo urgente para Flying Barcelona */}
          <div
            data-testid="vega-item-urgente"
            data-vega-urgente="5"
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-md, 10px)',
              background: 'var(--bg-card, #111114)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.12))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>Confirmação mais antiga (exemplo): mandar a B7 para o Claude Code A. O Barcelona mergulha aqui.</span>
            <span style={{ color: CORES.decisao, fontSize: '12px', fontFamily: 'monospace' }}>
              data-vega-urgente=&quot;5&quot;
            </span>
          </div>
        </section>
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
