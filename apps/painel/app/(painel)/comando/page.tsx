'use client';

// Centro de comando na linguagem do site da Sintetica: herói com título display e placar de números grandes ao lado do
// Vega (núcleo com as pontas reais), e seções numeradas — decisões, rede de agentes, execuções e fluxo ao vivo.
import React from 'react';
import { ConfirmCard, LiveFeed, FeedEvent, Skeleton, EmptyState, numeroDaTela } from '@painel/ui';
import { useCommandCenter } from '../../../features/comando/useCommandCenter';
import type { CentroAgente } from '../../../features/comando/types';
import { CartaoDeChavesVencendo } from '../../../features/conexoes/ListaDeAlertasDeChaves';
import { VegaNoComando } from '../../../features/vega/VegaNoComando';
import { IconeDoAgente } from '../../../components/vega/IconeDoAgente';
import h from '../home.module.css';

function usd(v: number): string {
  return `US$ ${v.toFixed(2)}`;
}

const ESTADO_DO_AGENTE: Record<CentroAgente['status'], string> = {
  running: 'executando',
  idle: 'aguardando',
  error: 'com erro',
  offline: 'offline',
};

// Tela: "[NN / Comando]", o número do menu (numeroDaTela). Subseção: "[01 · Rede]", contagem dentro da tela, para não parecer outra tela.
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

export default function CentroDeComandoPage() {
  const { dados, eventos, statusDoFluxo, loading, error, reload, decidindo, erroDeAcao, aprovar, recusar } = useCommandCenter();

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
        Centro de <span className={h.displayAcento}>comando</span>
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
          title="Erro ao carregar o centro de comando"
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

  const secaoDecisoes = (
    <section aria-labelledby="heading-confirmacoes">
      <Rotulo n="01" secao="Decisões" sub dim="comandos que esperam o seu aval" />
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

      {/* [01] Herói: título, estado e placar; o Vega ao lado */}
      <section className={h.hero} aria-label="Resumo do comando">
        <div className={h.heroTexto}>
          {titulo}
          <p className={h.lead}>
            O Vega lê os eventos de todos os agentes, roteia o trabalho e chama você quando uma decisão é sua.
          </p>
          <div className={h.chips}>
            <span className={`${h.chip} ${fluxoConectado ? h.chipOk : ''}`} role="status">
              <span className={h.chipPonto} aria-hidden="true" />
              {rotuloDoFluxo}
            </span>
            <span className={`${h.chip} ${h.chipAcento}`}>
              {agentesEmExecucao.length} em execução
            </span>
          </div>
          <ul className={h.placar}>
            <li className={h.placarItem}>
              <span className={h.placarRotulo}>Custo do dia</span>
              <span className={h.placarValor}>
                {usd(uso.hojeUsd)}
                <Linha valores={uso.serieUsd} />
              </span>
              <span className={h.placarSub}>
                {(uso.tokensHoje / 1000).toFixed(0)}k tokens · {(uso.tokensCacheHoje / 1000).toFixed(0)}k do cache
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
              <span className={h.placarRotulo}>Execuções ativas</span>
              <span className={h.placarValor}>{execucoes.length}</span>
              <span className={h.placarSub}>{execucoes.length === 0 ? 'nenhuma execução viva' : 'sessões em andamento'}</span>
            </li>
            <li className={h.placarItem}>
              <span className={h.placarRotulo}>Fila de decisão</span>
              <span className={`${h.placarValor} ${pendentes.length > 0 ? h.placarValorAlerta : ''}`}>{pendentes.length}</span>
              <span className={h.placarSub}>{pendentes.length > 0 ? 'esperando o seu aval' : 'nada pendente'}</span>
            </li>
          </ul>
        </div>
        <div className={h.heroVega}>
          <VegaNoComando agentes={agentes} />
        </div>
      </section>

      <div className={h.corpo}>
        <div className={h.colunaSecoes}>
          {/* Decisão pendente vem antes de tudo; sem pendência, desce para depois da rede */}
          {pendentes.length > 0 ? secaoDecisoes : null}

          <section aria-labelledby="heading-agentes">
            <Rotulo n="02" secao="Rede" sub dim="agentes e batimentos" />
            <div className={h.secaoTopo}>
              <h2 id="heading-agentes" className={h.secaoTitulo}>
                Rede de agentes
              </h2>
              <button type="button" className={h.atualizar} onClick={reload} aria-label="Atualizar centro de comando">
                Atualizar
              </button>
            </div>
            {agentes.length === 0 ? (
              <p className={h.vazio}>A API respondeu e ainda não há agentes na rede.</p>
            ) : (
              <ul className={h.linhas}>
                {agentes.map((agent, i) => (
                  <li key={agent.slug} className={h.linhaItem}>
                    <span className={h.linhaIndice}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={h.linhaNome}>
                      <span className={`${h.iconeAgente} ${agent.status === 'running' ? h.iconeRodando : ''}`}>
                        <IconeDoAgente agente={`${agent.slug} ${agent.nome}`} estado={agent.status} tamanho={30} />
                      </span>
                      {agent.nome}
                    </span>
                    <span className={h.linhaDireita}>
                      {agent.conta ? <span className={h.chip}>{agent.conta}</span> : null}
                      <span
                        className={`${h.chip} ${agent.status === 'running' ? h.chipAcento : agent.status === 'error' ? h.chipAlerta : agent.status === 'idle' ? h.chipOk : ''}`}
                      >
                        {ESTADO_DO_AGENTE[agent.status]}
                      </span>
                    </span>
                    <span className={h.linhaMeta}>{agent.host ?? 'host não informado'}</span>
                    {agent.progresso !== null ? (
                      <span className={h.trilho} aria-label={`Progresso da tarefa: ${agent.progresso}%`}>
                        <span className={h.trilhoLuz} style={{ width: `${agent.progresso}%`, display: 'block' }} />
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {pendentes.length === 0 ? secaoDecisoes : null}

          <section aria-labelledby="heading-execucoes">
            <Rotulo n="03" secao="Execuções" sub dim="tarefas em andamento" />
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
                      {r.progresso !== null ? (
                        <span className={h.percentual}>{r.progresso}%</span>
                      ) : (
                        <span className={h.chip}>{r.estado}</span>
                      )}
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
          <Rotulo n="04" secao="Ao vivo" sub dim="eventos da rede" />
          <div className={h.fluxoCaixa}>
            <LiveFeed events={eventos as FeedEvent[]} maxItems={30} />
          </div>
        </aside>
      </div>
    </div>
  );
}
