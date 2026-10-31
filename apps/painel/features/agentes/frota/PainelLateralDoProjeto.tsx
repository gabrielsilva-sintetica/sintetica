'use client';

// G5: Painel lateral do projeto focado na galáxia.
// Mostra a lista dos agentes do projeto com logos, estado, última mensagem e botão para falar com o Vega.
import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, MessageSquareText, Waypoints, X } from 'lucide-react';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import {
  NOME_DO_PAPEL,
  NOME_DO_STATUS,
  NOME_DO_TIPO,
  haQuanto,
  linkDoRef,
  type AgenteDaFrota,
  type Frota,
} from './frota-api';
import { abrirConversaCom } from './FrotaPorProjeto';
import { todosOsCorpos, type Planeta } from './galaxia';
import estilos from './galaxia.module.css';
import estilosDasSecoes from './secoes.module.css';

export function PainelLateralDoProjeto({
  planeta,
  frota,
  aoFechar,
}: {
  planeta: Planeta;
  frota: Frota;
  aoFechar: () => void;
}) {
  const agentes = todosOsCorpos(planeta.luas).map((l) => l.a);

  return (
    <aside className={estilos.painelLateral} aria-label={`Agentes do projeto ${planeta.nome}`}>
      {/* Puxador da gaveta de baixo (visível apenas no celular) */}
      <div className={estilos.puxadorGaveta} aria-hidden="true" />

      <header className={estilos.painelCabecalho}>
        <div>
          <span className={estilos.painelProjetoBadge}>Projeto em foco</span>
          <h3 className={estilos.painelTitulo}>{planeta.nome}</h3>
          <span className={estilos.painelContagem}>
            {agentes.length} {agentes.length === 1 ? 'agente' : 'agentes'}
            {planeta.ativo ? <strong className={estilos.painelTrabalhando}> · executando</strong> : null}
          </span>
        </div>
        <button
          type="button"
          className={estilos.painelFechar}
          onClick={aoFechar}
          aria-label="Fechar painel do projeto e voltar à visão geral"
          title="Fechar foco do projeto"
        >
          <X size={16} />
        </button>
      </header>

      <p className={estilos.painelPorque}>
        <strong>Por que fica aqui</strong>
        {planeta.porque}
      </p>

      {planeta.secoes?.length ? (
        <section className={estilosDasSecoes.painelSecoes} aria-label={`Seções de ${planeta.nome}`}>
          <strong className={estilosDasSecoes.painelSecoesTitulo}>Seções do projeto</strong>
          <ul>
            {planeta.secoes.map((b) => (
              <li key={b.corpo} className={b.escala === 'obra' ? estilosDasSecoes.noite : b.s.estado === 'active' ? undefined : estilosDasSecoes.listaParada}>
                <details>
                  <summary>
                    <span className={estilosDasSecoes.painelSecaoPonto} data-ativa={b.ativo} aria-hidden="true" />
                    <span className={estilosDasSecoes.painelSecaoNome}>{b.s.nome}</span>
                    <span className={estilosDasSecoes.painelSecaoSub}>
                      {b.s.origem === 'repo' ? `${b.s.commits30d ?? 0} commits em 30 dias` : b.s.estado === 'planned' ? 'sem código ainda' : 'fora do repositório'}
                      {b.agentes.length ? ` · ${b.agentes.length} agente${b.agentes.length > 1 ? 's' : ''}` : ''}
                    </span>
                  </summary>
                  {b.s.resumo ? <p>{b.s.resumo}</p> : null}
                  <p className={estilosDasSecoes.painelSecaoPorque}>{b.porque}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link href={`/spider?foco=${encodeURIComponent(planeta.chave)}`} className={`${estilos.verNoSpider} ${estilos.verNoSpiderPainel}`}>
        <Waypoints size={13} aria-hidden="true" /> Ver no mapa do Spider
      </Link>

      {agentes.length === 0 ? (
        <div className={estilos.painelVazio}>
          <p>Nenhum bot ou agente operando neste projeto no momento.</p>
        </div>
      ) : (
        <ul className={estilos.painelLista}>
          {agentes.map((a) => {
            const link = linkDoRef(a.ref);
            const papel = a.papel && a.papel !== 'hosted' ? NOME_DO_PAPEL[a.papel] : null;
            const ferramenta = NOME_DO_TIPO[a.tipo] ?? a.tipo;

            return (
              <li key={a.slug} className={estilos.painelItem} data-status={a.status}>
                <button
                  type="button"
                  className={estilos.painelItemBotao}
                  onClick={() => abrirConversaCom(a, frota)}
                  aria-label={`Falar com ${a.nome} pelo Vega`}
                >
                  <span className={estilos.painelItemIcone} data-status={a.status}>
                    <LogoDoAgente tipo={a.tipo} provedor={a.provedor} tamanho={16} />
                  </span>
                  <div className={estilos.painelItemInfo}>
                    <span className={estilos.painelItemNome}>{a.nome}</span>
                    <span className={estilos.painelItemSub}>
                      {[ferramenta, papel, a.conta].filter(Boolean).join(' · ')}
                    </span>
                    {a.execucao?.resumo ? (
                      <span className={estilos.painelItemAgora}>{a.execucao.resumo}</span>
                    ) : a.ultimaMensagem ? (
                      <span className={estilos.painelItemUltima}>
                        {a.ultimaMensagem.volta ? '↙ ' : '↗ '}
                        {a.ultimaMensagem.texto}
                      </span>
                    ) : null}
                  </div>
                  <div className={estilos.painelItemStatus}>
                    <span className={estilos.painelItemPonto} data-status={a.status} />
                    <span>{NOME_DO_STATUS[a.status]}</span>
                    <span className={estilos.painelItemVisto}>{haQuanto(a.vistoEm)}</span>
                  </div>
                  <span className={estilos.painelItemFalar} aria-hidden="true">
                    <MessageSquareText size={13} />
                  </span>
                </button>
                {link ? (
                  <a
                    className={estilos.painelItemLink}
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Abrir ${a.nome} onde roda`}
                    title="Abrir onde roda"
                  >
                    <ArrowUpRight size={13} />
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
