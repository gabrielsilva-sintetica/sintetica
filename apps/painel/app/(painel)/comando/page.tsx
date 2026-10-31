'use client';

// Central de Comando: o Vega no centro, a cadeia de comando por camada (Sol, Diretores, Gerentes, Indústrias, Workers, e os
// Especialistas à parte), os números de eficiência e velocidade, o que roda sozinho (código e Grok Machines) e, no fim, as
// execuções e o fluxo ao vivo. Seções numeradas na linguagem do site; decisão pendente sobe para o topo.
import React from 'react';
import { ConfirmCard, LiveFeed, FeedEvent, Skeleton, EmptyState, numeroDaTela } from '@painel/ui';
import { useCommandCenter } from '../../../features/comando/useCommandCenter';
import { useCentral } from '../../../features/comando/central';
import { Hierarquia } from '../../../features/comando/Hierarquia';
import { MapaDaOperacao } from '../../../features/comando/MapaDaOperacao';
import { PainelDeEficiencia, sinaisDeAtencao } from '../../../features/comando/PainelDeEficiencia';
import { RodandoSozinho } from '../../../features/comando/RodandoSozinho';
import { useFrota } from '../../../features/agentes/frota/useFrota';
import { useVelocidade } from '../../../features/inicio/velocidade';
import { CartaoDeChavesVencendo } from '../../../features/conexoes/ListaDeAlertasDeChaves';
import { useManualDeBordo } from '../../../lib/camadas';
import { useAgora } from '../../../lib/use-agora';
import { useEmDemonstracao } from '../../../lib/use-demo';
import h from '../home.module.css';
import c from '../../../features/comando/central.module.css';

function usd(v: number): string {
  return `US$ ${v.toFixed(2)}`;
}

// Tela: "[NN / Comando]", o número do menu (numeroDaTela). Subseção: "[01 · Hierarquia]", contagem dentro da tela, para não parecer outra tela.
function Rotulo({ n, secao, dim, sub }: { n: string; secao: string; dim?: string; sub?: boolean }) {
  return (
    <p className={h.eyebrow}>
      [{n} {sub ? '·' : '/'} {secao}]{dim ? <span className={h.eyebrowDim}>{dim}</span> : null}
    </p>
  );
}

/** Linha de tendência do custo (decorativa: o valor está escrito ao lado). */
function Linha({ valores }: { valores: number[] }) {
  if (valores.length < 2) return null;
  const min = Math.min(...valores);
  const faixa = Math.max(...valores) - min || 1;
  const pontos = valores
    .map((v, i) => `${((i / (valores.length - 1)) * 96).toFixed(1)},${(30 - ((v - min) / faixa) * 28).toFixed(1)}`)
    .join(' ');
  return (
    <svg className={h.linha} viewBox="0 0 96 32" aria-hidden="true">
      <polyline points={pontos} fill="none" stroke="var(--accent-hi)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function CentralDeComandoPage() {
  const demo = useEmDemonstracao();
  const { dados, eventos, statusDoFluxo, loading, error, reload, decidindo, erroDeAcao, aprovar, recusar } = useCommandCenter();
  const { frota } = useFrota(!demo);
  const { central, atualizar: atualizarCentral, latenciaMs } = useCentral(!demo);
  const velocidade = useVelocidade(7, !demo).velocidade;
  const { manual } = useManualDeBordo(!demo);
  const agora = useAgora(30_000);

  const fluxoConectado = statusDoFluxo === 'connected';
  const rotuloDoFluxo =
    statusDoFluxo === 'connected'
      ? 'Fluxo ao vivo'
      : statusDoFluxo === 'idle'
        ? 'Fluxo desligado'
        : statusDoFluxo === 'error'
          ? 'Fluxo sem conexão'
          : 'Conectando ao fluxo…';

  const titulo = (
    <>
      <Rotulo n={numeroDaTela('comando')} secao="Comando" dim="Painel A2A · Sintetica" />
      <h1 className={h.display}>
        Central de <span className={h.displayAcento}>comando</span>
      </h1>
    </>
  );

  if (loading) {
    return (
      <div className={h.pagina}>
        <div className={h.heroTexto}>{titulo}</div>
        <Skeleton style={{ height: '420px', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  if (error || !dados) {
    return (
      <div className={h.pagina}>
        <div className={h.heroTexto}>{titulo}</div>
        <EmptyState
          title="Erro ao carregar a central de comando"
          description={error ?? 'Resposta vazia da API.'}
          actionLabel="Tentar de novo"
          onAction={reload}
        />
      </div>
    );
  }

  const { agentes, execucoes, pendentes, uso } = dados;
  const agentesConectados = agentes.filter((a) => a.status !== 'offline');
  const agentesEmExecucao = agentes.filter((a) => a.status === 'running');
  const sinais = sinaisDeAtencao(central, frota, agora);
  const cachePct = central && central.vega.hoje.chamadas > 0 ? `${central.vega.hoje.cachePct.toFixed(0)}% de cache` : `${(uso.tokensCacheHoje / 1000).toFixed(0)}k do cache`;

  // Com pendência, a decisão sobe para o topo (01) e as demais seções descem um número; sem ela, fica depois das tarefas que rodam sozinhas (05).
  const nn = (k: number) => String(k).padStart(2, '0');
  const base = pendentes.length > 0 ? 1 : 0;
  const secaoDecisoes = (
    <section aria-labelledby="heading-confirmacoes">
      <Rotulo n={nn(pendentes.length > 0 ? 1 : 5)} secao="Decisões" sub dim="comandos que esperam o seu aval" />
      <div className={h.secaoTopo}>
        <h2 id="heading-confirmacoes" className={h.secaoTitulo}>
          Fila de decisão
        </h2>
        {pendentes.length > 0 ? (
          <span className={`${h.chip} ${h.chipAlerta}`}>
            <span className={h.chipPonto} aria-hidden="true" />
            {pendentes.length} pendente{pendentes.length === 1 ? '' : 's'}
          </span>
        ) : null}
      </div>
      {pendentes.length === 0 ? (
        <p className={h.vazio}>Fila limpa. Nenhum comando aguardando aprovação.</p>
      ) : (
        <div className={h.decisoes}>
          {pendentes.map((act) => (
            <ConfirmCard
              key={act.id}
              action={{ id: act.id, agent: act.agente, action: act.acao, description: act.descricao, createdAt: act.criadoEm }}
              onApprove={aprovar}
              onReject={recusar}
              loading={decidindo === act.id}
            />
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className={h.pagina}>
      <CartaoDeChavesVencendo />

      {erroDeAcao ? (
        <div role="alert" className={h.alerta}>
          {erroDeAcao}
        </div>
      ) : null}

      {/* Herói: título e estado à esquerda, o placar de números à direita; o mapa da operação vem logo abaixo */}
      <section className={h.hero} aria-label="Resumo do comando">
        <div className={h.heroTexto}>
          {titulo}
          <p className={h.lead}>
            O Vega decide e despacha; a cadeia de comando, os números e as tarefas que rodam sozinhas ficam aqui, ao vivo.
          </p>
          <div className={h.chips}>
            <span className={`${h.chip} ${fluxoConectado ? h.chipOk : ''}`} role="status">
              <span className={h.chipPonto} aria-hidden="true" />
              {rotuloDoFluxo}
            </span>
            <span className={`${h.chip} ${h.chipAcento}`}>{agentesEmExecucao.length} em execução</span>
            {central ? (
              <span className={`${h.chip} ${sinais.length > 0 ? h.chipAlerta : h.chipOk}`}>
                <span className={h.chipPonto} aria-hidden="true" />
                {sinais.length > 0 ? `${sinais.length} sinal${sinais.length === 1 ? '' : 'is'} de atenção` : 'sem sinais de atenção'}
              </span>
            ) : null}
          </div>
        </div>
        <div className={c.cabecaPlacar}>
          <ul className={h.placar}>
            <li className={h.placarItem}>
              <span className={h.placarRotulo}>Custo do dia</span>
              <span className={h.placarValor}>
                {usd(central?.vega.hoje.custoUsd ?? uso.hojeUsd)}
                <Linha valores={uso.serieUsd} />
              </span>
              <span className={h.placarSub}>
                {(uso.tokensHoje / 1000).toFixed(0)}k tokens · {cachePct}
              </span>
            </li>
            <li className={h.placarItem}>
              <span className={h.placarRotulo}>Agentes conectados</span>
              <span className={h.placarValor}>
                {agentesConectados.length}/{agentes.length}
              </span>
              <span className={h.placarSub}>{agentesEmExecucao.length} executando agora</span>
            </li>
            <li className={h.placarItem}>
              <span className={h.placarRotulo}>Comandos na fila</span>
              <span className={h.placarValor}>{central ? central.fila.naFila : '…'}</span>
              <span className={h.placarSub}>{execucoes.length === 0 ? 'nenhuma execução viva' : `${execucoes.length} execuç${execucoes.length === 1 ? 'ão' : 'ões'} ativa${execucoes.length === 1 ? '' : 's'}`}</span>
            </li>
            <li className={h.placarItem}>
              <span className={h.placarRotulo}>Fila de decisão</span>
              <span className={`${h.placarValor} ${pendentes.length > 0 ? h.placarValorAlerta : ''}`}>{pendentes.length}</span>
              <span className={h.placarSub}>{pendentes.length > 0 ? 'esperando o seu aval' : 'nada pendente'}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Decisão pendente vem antes de tudo; sem pendência, a fila de decisão desce para o fim */}
      {pendentes.length > 0 ? secaoDecisoes : null}

      <section aria-labelledby="heading-mapa">
        <Rotulo n={nn(1 + base)} secao="Mapa" sub dim="o caminho de um pedido, do Painel ao Vega, à fila, aos Diretores e a quem executa" />
        <div className={h.secaoTopo}>
          <h2 id="heading-mapa" className={h.secaoTitulo}>
            A operação agora
          </h2>
          <span className={h.secaoNota}>números e movimento reais</span>
        </div>
        <MapaDaOperacao frota={frota} central={central} decisoesPendentes={pendentes.length} fluxoConectado={fluxoConectado} latenciaApiMs={latenciaMs} agora={agora} />
      </section>

      <section aria-labelledby="heading-hierarquia">
        <Rotulo n={nn(2 + base)} secao="Hierarquia" sub dim="Sol, Diretores, Gerentes, Indústrias, Workers e Especialistas" />
        <div className={h.secaoTopo}>
          <h2 id="heading-hierarquia" className={h.secaoTitulo}>
            A cadeia de comando
          </h2>
          <button
            type="button"
            className={h.atualizar}
            onClick={() => {
              reload();
              atualizarCentral();
            }}
            aria-label="Atualizar a central de comando"
          >
            Atualizar
          </button>
        </div>
        <Hierarquia frota={frota} central={central} manual={manual} agora={agora} />
      </section>

      <section aria-labelledby="heading-eficiencia">
        <Rotulo n={nn(3 + base)} secao="Eficiência" sub dim="custo, cache, latência, velocidade, fila, rotinas e cotas" />
        <div className={h.secaoTopo}>
          <h2 id="heading-eficiencia" className={h.secaoTitulo}>
            Eficiência e velocidade
          </h2>
          {central?.geradoEm ? <span className={h.secaoNota}>medido {agora === null ? '…' : new Date(central.geradoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span> : null}
        </div>
        <PainelDeEficiencia central={central} velocidade={velocidade} agora={agora} sinais={sinais} />
      </section>

      <section aria-labelledby="heading-sozinho">
        <Rotulo n={nn(4 + base)} secao="Rodando sozinho" sub dim="tarefas recorrentes do código e dos Grok Machines" />
        <div className={h.secaoTopo}>
          <h2 id="heading-sozinho" className={h.secaoTitulo}>
            Atualizações automáticas
          </h2>
          <span className={h.secaoNota}>sem gastar IA do Vega</span>
        </div>
        <RodandoSozinho central={central} agora={agora} />
      </section>

      <div className={h.corpo}>
        <div className={h.colunaSecoes}>
          {pendentes.length === 0 ? secaoDecisoes : null}

          <section aria-labelledby="heading-execucoes">
            <Rotulo n={nn(6)} secao="Execuções" sub dim="tarefas em andamento" />
            <div className={h.secaoTopo}>
              <h2 id="heading-execucoes" className={h.secaoTitulo}>
                Em execução
              </h2>
            </div>
            {execucoes.length === 0 ? (
              <p className={h.vazio}>Nenhum agente está executando agora.</p>
            ) : (
              <ul className={h.linhas}>
                {execucoes.map((r, i) => (
                  <li key={r.id} className={h.linhaItem}>
                    <span className={h.linhaIndice}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={h.linhaNome}>{r.titulo}</span>
                    <span className={h.linhaDireita}>
                      {r.progresso !== null ? <span className={h.percentual}>{r.progresso}%</span> : <span className={h.chip}>{r.estado}</span>}
                    </span>
                    <span className={h.linhaMeta}>
                      {r.id.slice(0, 8)} · {r.ferramenta} · {r.agente ?? 'agente desconhecido'}
                    </span>
                    {r.passo ? <span className={h.passo}>{r.passo}</span> : null}
                    {r.progresso !== null ? (
                      <span className={h.trilho} aria-hidden="true">
                        <span className={h.trilhoLuz} style={{ width: `${r.progresso}%`, display: 'block' }} />
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className={h.fluxo} aria-label="Eventos em tempo real da rede multi-agêntica">
          <Rotulo n={nn(7)} secao="Ao vivo" sub dim="eventos da rede" />
          <div className={h.fluxoCaixa}>
            <LiveFeed events={eventos as FeedEvent[]} maxItems={30} />
          </div>
        </aside>
      </div>
    </div>
  );
}
