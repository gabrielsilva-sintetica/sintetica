'use client';

// Página de Workers (D1e): os chats abertos em guias de navegador pelos agentes — o navegador do próprio Grok, o
// navegador embutido do Claude, os navegadores dos outros agentes —, como o banco calcula em GET compute?kind=workers.
// Agrupados pelo navegador que o bot gravou; cada um com a ferramenta, a conta, a máquina, a guia, quem o comanda, o
// projeto e a última troca. Na galáxia eles são os drones de manutenção perto de quem os comanda.
import React, { useMemo, useState } from 'react';
import { PageHeader, StatTile, StatusDot, Skeleton, ErrorState, rotuloDaTela } from '@painel/ui';
import { ExternalLink, Layers, Clock, Sparkles, Bot, RefreshCw, User, MessageSquare, AppWindow, Monitor } from 'lucide-react';
import { useFrota } from '../agentes/frota/useFrota';
import { haQuanto, NOME_DO_STATUS, NOME_DO_TIPO } from '../agentes/frota/frota-api';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { ArsenalDaCamada, BotaoDoManual, SeloDaCamada } from '../../components/frota/ManualDeBordo';
import { narrativaDoTipo, useManualDeBordo } from '../../lib/camadas';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { useComputacao, type Worker } from '../computacao/compute-api';
import estilos from './workers.module.css';

const SEM_NAVEGADOR = 'navegador não informado';

const VARIANTE: Record<Worker['status'], 'accent' | 'ok' | 'danger' | 'idle'> = {
  busy: 'accent',
  online: 'ok',
  error: 'danger',
  idle: 'idle',
  offline: 'idle',
};

function CartaoDoWorker({ w, aoFalar }: { w: Worker; aoFalar: (() => void) | null }) {
  const { manual } = useManualDeBordo();
  const narrativa = narrativaDoTipo(manual, w.tipo, w.provedor);
  return (
    <div className={estilos.cartaoWorker} data-aposentado={!!w.aposentadoEm}>
      <div>
        <div className={estilos.topoWorker}>
          <div className={estilos.identidadeWorker}>
            <div className={estilos.iconeNavegador} aria-hidden="true">
              <LogoDoAgente tipo={w.tipo} provedor={w.provedor} tamanho={22} />
            </div>
            <div className={estilos.titulosWorker}>
              <h3 className={estilos.nomeWorker} title={w.nome}>
                {w.nome}
              </h3>
              <span className={estilos.subtituloWorker}>
                <SeloDaCamada camada={w.camada} compacto />
                {narrativa ?? NOME_DO_TIPO[w.tipo] ?? w.tipo}
                {w.conta ? (
                  <span className={estilos.tagConta}>
                    <User size={10} aria-hidden="true" />
                    {w.conta}
                  </span>
                ) : null}
              </span>
            </div>
          </div>
          <div className={estilos.estado}>
            <StatusDot status={VARIANTE[w.status]} pulse={w.status === 'busy'} />
            <span>{w.aposentadoEm ? 'aposentado' : (NOME_DO_STATUS[w.status] ?? w.status)}</span>
          </div>
        </div>

        <div className={estilos.corpoWorker}>
          {w.navegador || w.host ? (
            <p className={estilos.ficha}>
              <Monitor size={11} aria-hidden="true" />
              {[w.navegador, w.host].filter(Boolean).join(' · ')}
            </p>
          ) : null}

          {w.ultimaMensagem ? (
            <div className={estilos.balaoMensagem}>
              <div className={estilos.balaoCabecalho}>
                <span>
                  <MessageSquare size={10} aria-hidden="true" /> {w.ultimaMensagem.volta ? 'Do worker' : 'Do painel'}
                </span>
                <span>{haQuanto(w.ultimaMensagem.em)}</span>
              </div>
              <p className={estilos.balaoTexto}>{w.ultimaMensagem.texto}</p>
            </div>
          ) : null}

          <div className={estilos.metaLinha}>
            {w.projeto ? (
              <span className={estilos.tagProjeto}>
                <Layers size={10} aria-hidden="true" />
                {w.projeto.nome}
              </span>
            ) : null}
            {w.pai ? (
              <span className={estilos.metaItem}>
                <Bot size={11} aria-hidden="true" />
                <span>
                  comandado por <strong>{w.pai.nome}</strong>
                </span>
              </span>
            ) : null}
            <span className={estilos.metaItem}>
              <Clock size={11} aria-hidden="true" />
              <span>{haQuanto(w.vistoEm)}</span>
            </span>
          </div>
        </div>
      </div>

      <div className={estilos.rodapeWorker}>
        <div>
          {w.guia ? (
            <a href={w.guia} target="_blank" rel="noopener noreferrer" className={estilos.linkRef}>
              <AppWindow size={11} aria-hidden="true" />
              <span>Abrir a guia</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          ) : w.ref ? (
            <span className={estilos.refTexto} title={w.ref}>
              {w.ref}
            </span>
          ) : null}
        </div>
        {aoFalar ? (
          <button type="button" className={estilos.botaoFalar} onClick={aoFalar} aria-label={`Falar com o Vega sobre ${w.nome}`}>
            <Sparkles size={11} aria-hidden="true" />
            <span>Falar com o Vega</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function WorkersDashboard() {
  const [aposentados, setAposentados] = useState(false);
  const { dados, carregando, erro, recarregar } = useComputacao('workers', { aposentados });
  const { frota } = useFrota();
  const [navegador, setNavegador] = useState<string>('todos');

  const workers = useMemo(() => dados?.workers ?? [], [dados]);
  const navegadores = useMemo(() => {
    const m = new Map<string, number>();
    for (const w of workers) m.set(w.navegador ?? SEM_NAVEGADOR, (m.get(w.navegador ?? SEM_NAVEGADOR) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [workers]);
  const ativos = workers.filter((w) => !w.aposentadoEm);
  const resumo = {
    total: ativos.length,
    trabalhando: ativos.filter((w) => w.status === 'busy').length,
    contas: new Set(ativos.map((w) => w.conta).filter(Boolean)).size,
    comandantes: new Set(ativos.map((w) => w.pai?.slug).filter(Boolean)).size,
  };
  const visiveis = navegador === 'todos' ? workers : workers.filter((w) => (w.navegador ?? SEM_NAVEGADOR) === navegador);

  return (
    <div className={estilos.tela}>
      <PageHeader
        eyebrow={rotuloDaTela('workers')}
        title="Workers"
        description="Os chats abertos em guias de navegador pelos agentes: o navegador do Grok, o embutido do Claude e os dos outros agentes."
      />

      <section className={estilos.heroi} aria-label="Resumo dos workers">
        <StatTile title="Workers" value={resumo.total} subtitle={`${navegadores.length} navegador(es)`} />
        <StatTile title="Trabalhando agora" value={resumo.trabalhando} subtitle={resumo.trabalhando ? 'em conversa' : 'nenhum em conversa'} />
        <StatTile title="Contas" value={resumo.contas} subtitle="rótulos das contas em uso" />
        <StatTile title="Comandantes" value={resumo.comandantes} subtitle="bots e sessões que comandam" />
      </section>

      <div className={estilos.barraControles}>
        <div className={estilos.segmentoContainer}>
          <div className="s-segmento" role="group" aria-label="Navegador dos workers">
            <button type="button" aria-pressed={navegador === 'todos'} onClick={() => setNavegador('todos')}>
              Todos ({workers.length})
            </button>
            {navegadores.map(([nome, n]) => (
              <button key={nome} type="button" aria-pressed={navegador === nome} onClick={() => setNavegador(nome)}>
                {nome} ({n})
              </button>
            ))}
          </div>
        </div>
        <div className={estilos.acoes}>
          <BotaoDoManual camadaInicial="worker" />
          <button type="button" className={estilos.botaoFalar} aria-pressed={aposentados} onClick={() => setAposentados((v) => !v)}>
            <span>{aposentados ? 'Esconder aposentados' : 'Ver aposentados'}</span>
          </button>
          <button type="button" onClick={recarregar} className={estilos.botaoFalar} aria-label="Atualizar os workers">
            <RefreshCw size={13} aria-hidden="true" />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {carregando && !dados ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : erro && !dados ? (
        <ErrorState title="Os workers não responderam" message={erro} onRetry={recarregar} />
      ) : visiveis.length === 0 ? (
        <VazioDesenhado
          arte="empty-workers"
          titulo={workers.length ? 'Nenhum worker neste navegador' : 'Nenhum worker registrado'}
          texto="Um worker aparece quando um agente abre um chat numa guia e o registra (a2a worker upsert)."
        />
      ) : (
        <div className={estilos.gradeWorkers} role="region" aria-label="Workers">
          {visiveis.map((w) => {
            const agente = frota?.agentes.find((a) => a.slug === w.slug);
            return <CartaoDoWorker key={w.slug} w={w} aoFalar={agente && frota ? () => abrirConversaCom(agente, frota) : null} />;
          })}
        </div>
      )}
      <ArsenalDaCamada camada="worker" />
    </div>
  );
}
