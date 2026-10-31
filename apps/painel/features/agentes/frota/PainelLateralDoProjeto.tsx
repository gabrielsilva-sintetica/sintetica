'use client';

// G5: Painel lateral do projeto focado na galáxia.
// Mostra a lista dos agentes do projeto com logos, estado, última mensagem e botão para falar com o Vega.
// Com uma seção aberta (clique na seção dentro do planeta, ou na lista "Seções do projeto"), o painel vira o da seção: o
// que é, de quem é, o que está sendo feito ali agora, o que foi feito por último, pastas, commits, deploy, agentes e as
// últimas execuções. Pedido do Gabriel (31/10): "Ao clicar numa seção dentro do planeta tem que mostrar aquele projeto!".
import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, LocateFixed, MessageSquareText, Waypoints, X } from 'lucide-react';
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
import { todosOsCorpos, type Planeta, type SecaoNoPlaneta } from './galaxia';
import {
  IconeDaSecao,
  NOME_DA_ESCALA,
  NOME_DO_DEPLOY,
  NOME_DO_ESTADO_DA_EXECUCAO,
  NOME_DO_TIPO_DA_SECAO,
  agoraNaPassagem,
  agoraNaSecao,
  agoraNoProjeto,
  dataBr,
  estadoDaSecao,
  passagensDaSecao,
  ultimoNaSecao,
} from './CartaoDoCorpo';
import { haQuanto as haQuantoMs, RASTRO_MS } from './rastros';
import { IconeDaPeca } from '../../../components/pecas/IconeDaPeca';
import estilos from './galaxia.module.css';
import estilosDasSecoes from './secoes.module.css';

export function PainelLateralDoProjeto({
  planeta,
  frota,
  aoFechar,
  secao = null,
  aoAbrirSecao,
  aoIrAteSecao,
}: {
  planeta: Planeta;
  frota: Frota;
  /** fecha o painel; a câmera fica onde está */
  aoFechar: () => void;
  /** a seção aberta (corpo `secoes/<projeto>--<seção>`); null = o painel do projeto */
  secao?: string | null;
  /** abre uma seção (ou volta ao projeto com null), sem mexer na câmera */
  aoAbrirSecao?: (corpo: string | null) => void;
  /** "Ir até aqui": abre a seção e voa até a base dela, que chega inteira na tela */
  aoIrAteSecao?: (corpo: string) => void;
}) {
  const agentes = todosOsCorpos(planeta.luas).map((l) => l.a);
  // quem trabalha de fato agora: os agentes da frota e os chats commitando nas seções (rastros do Git)
  const agora = agoraNoProjeto(agentes, planeta.secoes, frota.rastros);
  const aberta = secao ? planeta.secoes?.find((b) => b.corpo === secao) ?? null : null;
  if (aberta)
    return (
      <PainelDaSecao
        b={aberta}
        planeta={planeta}
        frota={frota}
        aoFechar={aoFechar}
        aoVoltar={() => aoAbrirSecao?.(null)}
        aoIrAte={aoIrAteSecao ? () => aoIrAteSecao(aberta.corpo) : undefined}
      />
    );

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
            {planeta.ativo || agora ? <strong className={estilos.painelTrabalhando}> · executando</strong> : null}
          </span>
        </div>
        <button
          type="button"
          className={estilos.painelFechar}
          onClick={aoFechar}
          aria-label="Fechar painel do projeto (a câmera fica onde está)"
        >
          <X size={16} />
        </button>
      </header>

      {agora ? (
        <div className={`${estilos.cartaoTarefa} ${estilosDasSecoes.painelAgora}`}>
          <strong>Agora</strong>
          <ul className={estilos.cartaoAgora}>
            {agora.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      ) : null}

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
                <button type="button" className={estilosDasSecoes.painelSecaoBotao} onClick={() => aoAbrirSecao?.(b.corpo)} aria-label={`Abrir a seção ${b.s.nome}`}>
                  <span className={estilosDasSecoes.painelSecaoPonto} data-ativa={estadoDaSecao(b, frota.rastros).status === 'busy'} aria-hidden="true" />
                  <span className={estilosDasSecoes.painelSecaoNome}>{b.s.nome}</span>
                  <span className={estilosDasSecoes.painelSecaoSub}>
                    {b.s.origem === 'repo' ? `${b.s.commits30d ?? 0} commits em 30 dias` : b.s.estado === 'planned' ? 'sem código ainda' : 'fora do repositório'}
                    {b.agentes.length ? ` · ${b.agentes.length} agente${b.agentes.length > 1 ? 's' : ''}` : ''}
                    {b.s.execucoesAbertas ? ` · ${b.s.execucoesAbertas} em execução` : ''}
                  </span>
                </button>
                {aoIrAteSecao ? (
                  <button
                    type="button"
                    className={estilosDasSecoes.irAteAqui}
                    onClick={() => aoIrAteSecao(b.corpo)}
                    aria-label={`Ir até a seção ${b.s.nome}`}
                    title="Ir até aqui"
                  >
                    <LocateFixed size={14} aria-hidden="true" />
                  </button>
                ) : null}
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
          {agentes.map((a) => (
            <ItemDoAgente key={a.slug} a={a} frota={frota} />
          ))}
        </ul>
      )}
    </aside>
  );
}

/** Um agente na lista do painel: logo, nome, o que faz agora (ou a última mensagem), estado, conversa e link de onde roda. */
function ItemDoAgente({ a, frota }: { a: AgenteDaFrota; frota: Frota }) {
  const link = linkDoRef(a.ref);
  const papel = a.papel && a.papel !== 'hosted' ? NOME_DO_PAPEL[a.papel] : null;
  const ferramenta = NOME_DO_TIPO[a.tipo] ?? a.tipo;
  return (
    <li className={estilos.painelItem} data-status={a.status}>
      <button type="button" className={estilos.painelItemBotao} onClick={() => abrirConversaCom(a, frota)} aria-label={`Falar com ${a.nome} pelo Vega`}>
        <span className={estilos.painelItemIcone} data-status={a.status}>
          <LogoDoAgente tipo={a.tipo} provedor={a.provedor} tamanho={16} />
        </span>
        <div className={estilos.painelItemInfo}>
          <span className={estilos.painelItemNome}>{a.nome}</span>
          <span className={estilos.painelItemSub}>
            {[ferramenta, papel, a.conta, a.execucao?.secaoDeduzida ? 'seção pela branch' : null].filter(Boolean).join(' · ')}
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
        <a className={estilos.painelItemLink} href={link} target="_blank" rel="noreferrer" aria-label={`Abrir ${a.nome} onde roda`}>
          <ArrowUpRight size={13} />
        </a>
      ) : null}
    </li>
  );
}

/** O painel da seção aberta: o projeto dela, com o dado real da varredura, das execuções e da frota. */
function PainelDaSecao({
  b,
  planeta,
  frota,
  aoFechar,
  aoVoltar,
  aoIrAte,
}: {
  b: SecaoNoPlaneta;
  planeta: Planeta;
  frota: Frota;
  aoFechar: () => void;
  aoVoltar: () => void;
  aoIrAte?: () => void;
}) {
  const s = b.s;
  const estado = estadoDaSecao(b, frota.rastros);
  const agora = agoraNaSecao(b, frota.agentes, frota.rastros);
  const ultimo = ultimoNaSecao(b, frota.rastros);
  const instante = Date.now();
  const passagens = passagensDaSecao(b, frota.rastros)
    // só os commits: as execuções já estão em "Últimas execuções"
    .filter((p) => p.origem === 'commit' && !agoraNaPassagem(p, instante) && instante - p.fim < RASTRO_MS)
    .slice(0, 6);
  const agentesAqui = frota.agentes.filter((a) => b.agentes.includes(a.slug));
  const dados: Array<[string, string]> = [];
  if (s.origem === 'repo') {
    if (s.pastas.length) dados.push(['Pastas', s.pastas.join(' + ')]);
    dados.push(['Commits', `${s.commits ?? 0} no total · ${s.commits30d ?? 0} em 30 dias`]);
    dados.push(['Arquivos', String(s.arquivos ?? 0)]);
    if (s.ultimoCommit) dados.push(['Último commit', `${dataBr(s.ultimoCommit)} · ${haQuanto(s.ultimoCommit)}`]);
  } else dados.push(['Origem', 'contexto do cliente, ainda sem código']);
  dados.push(['Deploy', s.deploy.length ? s.deploy.map((d) => NOME_DO_DEPLOY[d] ?? d).join(' · ') : 'sem deploy próprio']);
  dados.push(['Execuções abertas', String(s.execucoesAbertas)]);

  return (
    <aside className={`${estilos.painelLateral} ${estilosDasSecoes.painelDaSecao}`} aria-label={`Seção ${s.nome} do projeto ${planeta.nome}`} data-secao={b.corpo}>
      <div className={estilos.puxadorGaveta} aria-hidden="true" />
      <header className={estilos.painelCabecalho}>
        <button type="button" className={estilos.painelFechar} onClick={aoVoltar} aria-label={`Voltar ao projeto ${planeta.nome}`}>
          <ChevronLeft size={16} />
        </button>
        <span className={estilosDasSecoes.secaoIcone} data-status={estado.status} aria-hidden="true">
          <IconeDaSecao tipo={s.tipo} obra={b.escala === 'obra'} tamanho={18} />
        </span>
        <div className={estilosDasSecoes.secaoTitulos}>
          <span className={estilos.painelProjetoBadge}>
            {NOME_DO_TIPO_DA_SECAO[s.tipo]} de {planeta.nome} · {NOME_DA_ESCALA[b.escala]}
          </span>
          <h3 className={estilos.painelTitulo}>{s.nome}</h3>
          <span className={estilos.painelContagem}>
            {estado.rotulo}
            {agentesAqui.length ? ` · ${agentesAqui.length} ${agentesAqui.length === 1 ? 'agente' : 'agentes'}` : ''}
            {s.execucoesAbertas ? ` · ${s.execucoesAbertas} em execução` : ''}
          </span>
        </div>
        <button type="button" className={estilos.painelFechar} onClick={aoFechar} aria-label="Fechar o painel (a câmera fica onde está)">
          <X size={16} />
        </button>
      </header>

      <div className={estilosDasSecoes.secaoRolagem}>
        {aoIrAte ? (
          <button type="button" className={estilosDasSecoes.irAteAquiLargo} onClick={aoIrAte}>
            <LocateFixed size={14} aria-hidden="true" /> Ir até aqui
          </button>
        ) : null}
        <div className={estilos.cartaoTarefa} data-vazio={agora ? undefined : true}>
          <strong>Agora</strong>
          {agora ? (
            <ul className={estilos.cartaoAgora}>
              {agora.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          ) : (
            'Nada em execução agora'
          )}
        </div>
        {ultimo ? (
          <p className={estilos.cartaoUltimo}>
            <strong>Por último · {haQuanto(ultimo.quando)}</strong>
            {ultimo.texto}
          </p>
        ) : null}
        {s.resumo ? <p className={estilosDasSecoes.secaoResumo}>{s.resumo}</p> : null}
        <p className={estilos.cartaoPorque}>
          <strong>Por que existe e por que fica aqui</strong>
          {b.porque}
        </p>

        <dl className={estilosDasSecoes.secaoDados}>
          {dados.map(([r, v]) => (
            <div key={r}>
              <dt>{r}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <strong className={estilosDasSecoes.painelSecoesTitulo}>Agentes nesta seção</strong>
        {agentesAqui.length ? (
          <ul className={`${estilos.painelLista} ${estilosDasSecoes.secaoAgentes}`}>
            {agentesAqui.map((a) => (
              <ItemDoAgente key={a.slug} a={a} frota={frota} />
            ))}
          </ul>
        ) : (
          <p className={estilosDasSecoes.secaoVazio}>Nenhum agente marcado nesta seção ainda.</p>
        )}

        <strong className={estilosDasSecoes.painelSecoesTitulo}>Últimas execuções</strong>
        {s.ultimasExecucoes.length ? (
          <ol className={estilosDasSecoes.secaoExecucoes}>
            {s.ultimasExecucoes.map((r) => (
              <li key={r.id} data-estado={r.estado}>
                <span className={estilosDasSecoes.execLogo} aria-hidden="true">
                  <LogoDoAgente tipo={r.agente?.tipo ?? r.ferramenta ?? 'other'} provedor={null} tamanho={14} />
                </span>
                <span className={estilosDasSecoes.execTexto}>
                  <span className={estilosDasSecoes.execResumo}>{r.resumo ?? `${r.agente?.nome ?? 'Execução'} sem resumo`}</span>
                  <span className={estilosDasSecoes.execSub}>
                    {[r.agente?.nome, NOME_DO_ESTADO_DA_EXECUCAO[r.estado] ?? r.estado, r.branch, haQuanto(r.visto ?? r.fim ?? r.inicio)].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={estilosDasSecoes.secaoVazio}>Nenhuma execução marcada nesta seção ainda.</p>
        )}

        {/* quem commita agora fica no "Agora"; aqui, quem passou nas últimas 12 h (RASTRO_MS) */}
        <strong className={estilosDasSecoes.painelSecoesTitulo}>Esteve aqui</strong>
        {passagens.length ? (
          <ol className={estilosDasSecoes.secaoExecucoes}>
            {passagens.map((p) => (
              <li key={p.id} data-estado="finished" data-gesto={p.gesto}>
                <span className={estilosDasSecoes.execLogo} aria-hidden="true">
                  <IconeDaPeca id={p.camada === 'worker' ? 'worker' : p.especialista ? 'satelite' : 'cruzador'} tamanho={14} />
                </span>
                <span className={estilosDasSecoes.execTexto}>
                  <span className={estilosDasSecoes.execResumo}>{p.resumo || p.assuntos[0] || p.quem}</span>
                  <span className={estilosDasSecoes.execSub}>
                    {[
                      p.quem,
                      haQuantoMs(Date.now() - p.fim),
                      p.telas.length ? `telas: ${p.telas.slice(0, 3).join(', ')}` : null,
                      p.commits ? `${p.commits} commit${p.commits === 1 ? '' : 's'} · ${p.nArquivos} arquivo${p.nArquivos === 1 ? '' : 's'}` : null,
                      p.branch,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={estilosDasSecoes.secaoVazio}>Ninguém passou por esta seção nas últimas 12 h.</p>
        )}

        <Link href={`/spider?foco=${encodeURIComponent(planeta.chave)}`} className={`${estilos.verNoSpider} ${estilos.verNoSpiderPainel}`}>
          <Waypoints size={13} aria-hidden="true" /> Ver {planeta.nome} no mapa do Spider
        </Link>
      </div>
    </aside>
  );
}
